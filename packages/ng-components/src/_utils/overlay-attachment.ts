export type OverlayAttachNode = string | HTMLElement | null | undefined | (() => string | HTMLElement | null | undefined);

const positions = new WeakMap<HTMLElement, { count: number; value: string; priority: string }>();

/** Multiple local overlays share only the position they actually acquired. */
function positionParent(target: HTMLElement): () => void {
  let record = positions.get(target);
  if (!record) {
    if (target.ownerDocument.defaultView?.getComputedStyle(target).position !== 'static') return () => {};
    record = { count: 0, value: target.style.getPropertyValue('position'), priority: target.style.getPropertyPriority('position') };
    positions.set(target, record);
    target.style.setProperty('position', 'relative', record.priority);
  }
  record.count++;
  const acquired = record;
  return () => {
    if (--acquired.count) return;
    if (target.style.position === 'relative' && target.style.getPropertyPriority('position') === acquired.priority) {
      if (acquired.value) target.style.setProperty('position', acquired.value, acquired.priority);
      else target.style.removeProperty('position');
    }
    positions.delete(target);
  };
}

/** Move only the existing context DOM: Angular retains its views, bindings and projected nodes. */
export class OverlayAttachment {
  private element: HTMLElement | null = null;
  private anchor: Comment | null = null;
  private container: HTMLElement | null = null;
  private target: HTMLElement | null = null;
  private local = false;
  private inline = false;
  private releasePosition?: () => void;
  private stopWatching?: () => void;

  constructor(private readonly document: Document, private readonly host: HTMLElement, private readonly kind: 'dialog' | 'drawer' | 'image-viewer' = 'dialog', private readonly defaultZIndex = 2500) {}

  /** Resolved business target; excludes the private container and is null for original-location rendering. */
  get targetElement(): HTMLElement | null { return this.target; }

  mount(element: HTMLElement | undefined, attach: OverlayAttachNode, local: boolean, visible: boolean, inline = false, zIndex?: number): HTMLElement | null {
    if (this.element !== (element ?? null)) {
      this.dispose(false);
      this.element = element ?? null;
    }
    if (!element) return null;
    let target: HTMLElement | null = null;
    try {
      const value = typeof attach === 'function' ? attach() : attach;
      target = typeof value === 'string' ? this.document.querySelector<HTMLElement>(value) : value ?? null;
      if (!target?.isConnected || target.ownerDocument !== this.document || target.nodeType !== 1
        || this.host === target || element.contains(target) || this.container?.contains(target)) target = null;
      if (target === this.document.documentElement) target = this.document.body;
    } catch { /* Invalid selectors/resolvers retain the original rendering location. */ }
    local &&= !!target && target !== this.document.body;
    const focused = this.document.activeElement as HTMLElement | null;
    const restoreFocus = () => {
      if (visible && focused && element.contains(focused) && focused.isConnected && this.document.activeElement !== focused) focused.focus({ preventScroll: true });
    };
    if (!target) {
      this.dispose(true);
      restoreFocus();
      return null;
    }
    if (this.target !== target || this.local !== local || this.inline !== inline) {
      this.stopWatching?.(); this.stopWatching = undefined;
      this.releasePosition?.(); this.releasePosition = undefined;
    }
    this.target = target; this.local = local; this.inline = inline;
    if (!this.anchor) {
      this.anchor = this.document.createComment(`t-${this.kind}-attachment`);
      element.before(this.anchor);
    }
    if (!this.container) {
      this.container = this.document.createElement('div');
      this.container.setAttribute(`data-t-${this.kind}-attachment`, '');
    }
    if (this.container.parentElement !== target) target.appendChild(this.container);
    if (element.parentElement !== this.container) this.container.appendChild(element);
    if (visible && !inline) {
      if (local && !this.releasePosition) this.releasePosition = positionParent(target);
      if (!this.stopWatching) {
        const update = () => this.update();
        this.document.addEventListener('scroll', update, true);
        this.document.defaultView?.addEventListener('resize', update);
        const Observer = this.document.defaultView?.ResizeObserver;
        const observer = Observer ? new Observer(update) : null;
        observer?.observe(target);
        this.stopWatching = () => {
          this.document.removeEventListener('scroll', update, true);
          this.document.defaultView?.removeEventListener('resize', update);
          observer?.disconnect();
        };
      }
    } else {
      this.stopWatching?.(); this.stopWatching = undefined;
      this.releasePosition?.(); this.releasePosition = undefined;
    }
    this.container.style.cssText = inline ? `display:${visible ? 'contents' : 'none'};pointer-events:none;`
      : `display:${visible ? 'block' : 'none'};position:${local ? 'absolute' : 'fixed'};left:0;top:0;pointer-events:none;transform-origin:0 0;z-index:${Number.isFinite(zIndex) ? zIndex : this.defaultZIndex};${local ? 'overflow:hidden;' : ''}`;
    this.update();
    restoreFocus();
    return local ? target : null;
  }

  private update(): void {
    const container = this.container, target = this.target;
    if (!container || !target || this.inline) return;
    if (this.local) {
      Object.assign(container.style, { left: `${target.scrollLeft}px`, top: `${target.scrollTop}px`, width: `${target.clientWidth}px`, height: `${target.clientHeight}px` });
    } else {
      // Compensate translated/positive axis-scaled ancestors; CDK/Dialog uses viewport coordinates.
      container.style.width = `${this.document.documentElement.clientWidth}px`;
      container.style.height = `${this.document.documentElement.clientHeight}px`;
      container.style.transform = 'none';
      const rect = container.getBoundingClientRect();
      const scaleX = rect.width / container.offsetWidth || 1, scaleY = rect.height / container.offsetHeight || 1;
      container.style.transform = `matrix(${1 / scaleX},0,0,${1 / scaleY},${-rect.left / scaleX},${-rect.top / scaleY})`;
    }
  }

  /** Never reinsert a context whose Angular view has already been destroyed. */
  dispose(restore = false): void {
    this.stopWatching?.(); this.stopWatching = undefined;
    this.releasePosition?.(); this.releasePosition = undefined;
    if (restore && this.element && this.anchor?.parentNode) this.anchor.after(this.element);
    this.container?.remove(); this.container = null;
    this.anchor?.remove(); this.anchor = null;
    this.target = null; this.local = false;
    if (!restore) this.element = null;
  }
}
