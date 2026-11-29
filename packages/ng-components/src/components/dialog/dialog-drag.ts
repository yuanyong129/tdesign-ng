interface DragPlacement {
  element: HTMLElement;
  value: string;
  priority: string;
  applied: string;
}

const INTERACTIVE = 'input,textarea,select,button,a,label,.t-input,.t-input-number,.t-textarea,.t-select-input,.t-range-input,.t-tag-input,[contenteditable]:not([contenteditable="false"]),[tabindex],[role="button"],[role="link"],[role="textbox"],[role="combobox"],[role="slider"],[role="switch"],[role="checkbox"],[role="radio"],[data-t-dialog-close]';

/** Owns only the temporary translate property, pointer capture and gesture listeners. */
export class DialogDrag {
  private placement: DragPlacement | null = null;
  private endGesture?: () => void;
  private stopWatching?: () => void;
  private clearClick?: () => void;

  constructor(private readonly document: Document) {}

  start(event: PointerEvent, element: HTMLElement, frame: HTMLElement, canDrag: () => boolean): void {
    if (this.endGesture || event.defaultPrevented || !event.isPrimary || event.button !== 0 || !canDrag()) return;
    const target = event.target as Element | null;
    const interactive = target?.closest(INTERACTIVE);
    if (!target || target.closest('.t-dialog') !== element || interactive && element.contains(interactive)
      || target !== element && !target.closest('.t-dialog__header')) return;
    this.clearClick?.();
    // Finish only our own entrance zoom; measuring a changing scale would make bounds unstable.
    for (const animation of element.getAnimations()) {
      if ((animation as CSSAnimation).animationName === 'tDialogZoomIn' && animation.playState !== 'finished') animation.finish();
    }
    const bounds = this.bounds(frame), before = element.getBoundingClientRect();
    if (before.width <= 0 || before.height <= 0 || before.width > bounds.right - bounds.left || before.height > bounds.bottom - bounds.top) return;
    if (this.placement && (this.placement.element !== element || element.style.getPropertyValue('translate') !== this.placement.applied
      || element.style.getPropertyPriority('translate') !== 'important')) this.reset();
    const hadPlacement = !!this.placement;
    this.placement ??= { element, value: element.style.getPropertyValue('translate'), priority: element.style.getPropertyPriority('translate'), applied: '' };
    const frameRect = frame.getBoundingClientRect();
    const scaleX = frameRect.width / frame.offsetWidth || 1, scaleY = frameRect.height / frame.offsetHeight || 1;
    // Resolve an existing CSS translate (including percentages/calc) by measuring, without parsing CSS.
    element.style.setProperty('translate', 'none', 'important');
    const base = element.getBoundingClientRect();
    const originX = (before.left - base.left) / scaleX, originY = (before.top - base.top) / scaleY;
    this.write(originX, originY);
    const x = event.clientX, y = event.clientY, id = event.pointerId;
    let moved = false;
    event.preventDefault(); event.stopPropagation();
    element.setAttribute('data-t-dialog-dragging', '');
    try { element.setPointerCapture(id); } catch { /* Document listeners also cover detached/capture-less environments. */ }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      if (!canDrag() || !element.isConnected || !(e.buttons & 1)) { this.stop(); return; }
      if (element.style.getPropertyValue('translate') !== this.placement?.applied || element.style.getPropertyPriority('translate') !== 'important') { this.reset(); return; }
      const current = this.bounds(frame);
      const dx = Math.max(current.left - before.left, Math.min(e.clientX - x, current.right - before.right));
      const dy = Math.max(current.top - before.top, Math.min(e.clientY - y, current.bottom - before.bottom));
      moved ||= Math.abs(dx) + Math.abs(dy) > 2;
      if (moved) this.write(originX + dx / scaleX, originY + dy / scaleY);
      e.preventDefault();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      this.stop();
      if (moved) this.suppressClick(element.closest('.t-dialog__ctx') ?? element);
      else if (!hadPlacement) this.reset();
    };
    const cancel = (e: PointerEvent) => { if (e.pointerId === id) this.stop(); };
    const blur = () => this.stop();
    const select = (e: Event) => e.preventDefault();
    this.document.addEventListener('pointermove', move, { passive: false });
    this.document.addEventListener('pointerup', up);
    this.document.addEventListener('pointercancel', cancel);
    this.document.addEventListener('selectstart', select, true);
    element.addEventListener('lostpointercapture', cancel);
    this.document.defaultView?.addEventListener('blur', blur);
    this.endGesture = () => {
      this.document.removeEventListener('pointermove', move);
      this.document.removeEventListener('pointerup', up);
      this.document.removeEventListener('pointercancel', cancel);
      this.document.removeEventListener('selectstart', select, true);
      element.removeEventListener('lostpointercapture', cancel);
      this.document.defaultView?.removeEventListener('blur', blur);
      element.removeAttribute('data-t-dialog-dragging');
      try { if (element.hasPointerCapture(id)) element.releasePointerCapture(id); } catch { /* Already detached/cancelled. */ }
      if (!moved && !hadPlacement) this.reset();
    };
    if (!this.stopWatching) {
      const reset = () => this.reset();
      const scroll = (e: Event) => {
        const node = e.target as Node | null;
        // Scrolling the editor/body itself must not reset the panel; only its coordinate frame changes.
        if (node === this.document || node?.contains?.(frame)) this.reset();
      };
      const width = frame.offsetWidth, height = frame.offsetHeight, panelWidth = element.offsetWidth, panelHeight = element.offsetHeight;
      const Observer = this.document.defaultView?.ResizeObserver;
      const observer = Observer ? new Observer(() => {
        if (frame.offsetWidth !== width || frame.offsetHeight !== height || element.offsetWidth !== panelWidth || element.offsetHeight !== panelHeight) this.reset();
      }) : null;
      observer?.observe(frame); observer?.observe(element);
      this.document.addEventListener('scroll', scroll, true);
      this.document.defaultView?.addEventListener('resize', reset);
      this.stopWatching = () => {
        this.document.removeEventListener('scroll', scroll, true);
        this.document.defaultView?.removeEventListener('resize', reset);
        observer?.disconnect();
      };
    }
  }

  stop(): void { const end = this.endGesture; this.endGesture = undefined; end?.(); }

  reset(): void {
    this.stop();
    this.stopWatching?.(); this.stopWatching = undefined;
    this.clearClick?.();
    const placement = this.placement; this.placement = null;
    if (!placement || placement.element.style.getPropertyValue('translate') !== placement.applied
      || placement.element.style.getPropertyPriority('translate') !== 'important') return;
    if (placement.value) placement.element.style.setProperty('translate', placement.value, placement.priority);
    else placement.element.style.removeProperty('translate');
  }

  private write(x: number, y: number): void {
    const placement = this.placement!;
    placement.element.style.setProperty('translate', `${x}px ${y}px`, 'important');
    placement.applied = placement.element.style.getPropertyValue('translate');
  }

  private bounds(frame: HTMLElement) {
    const rect = frame.getBoundingClientRect();
    return { left: Math.max(0, rect.left), top: Math.max(0, rect.top),
      right: Math.min(this.document.documentElement.clientWidth, rect.right), bottom: Math.min(this.document.documentElement.clientHeight, rect.bottom) };
  }

  private suppressClick(context: Element): void {
    const listener = (event: MouseEvent) => {
      if (context.contains(event.target as Node)) { event.preventDefault(); event.stopImmediatePropagation(); }
      this.clearClick?.();
    };
    const timer = setTimeout(() => this.clearClick?.(), 0);
    this.document.addEventListener('click', listener, true);
    this.clearClick = () => {
      clearTimeout(timer); this.document.removeEventListener('click', listener, true); this.clearClick = undefined;
    };
  }
}
