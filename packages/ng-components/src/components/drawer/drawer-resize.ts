import type { DrawerPlacement, DrawerSizeDragLimit, DrawerSizeDragContext } from './drawer.types';

/** One gesture owns its listeners and capture. Coordinates are CSS pixels in the drawer frame. */
export class DrawerResize {
  private stop: (() => void) | undefined;

  cancel(): void { this.stop?.(); }

  bounds(frame: HTMLElement, placement: DrawerPlacement, option: boolean | DrawerSizeDragLimit): DrawerSizeDragLimit {
    const available = Math.max(0, placement === 'left' || placement === 'right' ? frame.clientWidth : frame.clientHeight);
    const limit = typeof option === 'object' && option ? option : undefined;
    const max = Math.min(available, Math.max(0, Number.isFinite(limit?.max) ? limit!.max : available));
    const min = Math.min(max, Math.max(0, Number.isFinite(limit?.min) ? limit!.min : 8));
    return { min, max };
  }

  start(event: PointerEvent, frame: HTMLElement, panel: HTMLElement, placement: DrawerPlacement,
    option: boolean | DrawerSizeDragLimit, freeze: (size: number) => void, change: (context: DrawerSizeDragContext) => void): void {
    if (!option || !event.isPrimary || event.button !== 0 || this.stop) return;
    const handle = event.currentTarget as HTMLElement;
    const document = frame.ownerDocument, window = document.defaultView;
    if (!window) return;
    const horizontal = placement === 'left' || placement === 'right';
    const rect = frame.getBoundingClientRect();
    const scale = horizontal ? rect.width / frame.offsetWidth : rect.height / frame.offsetHeight;
    if (!Number.isFinite(scale) || scale <= 0) return;
    const initial = horizontal ? panel.getBoundingClientRect().width / scale : panel.getBoundingClientRect().height / scale;
    const coordinate = horizontal ? event.clientX : event.clientY;
    const direction = placement === 'right' || placement === 'bottom' ? -1 : 1;
    const bounds = this.bounds(frame, placement, option);
    const clamp = (value: number) => Math.min(bounds.max, Math.max(bounds.min, value));
    const start = clamp(initial);
    const pointer = event.pointerId;
    const select = (e: Event) => e.preventDefault();
    const finish = () => {
      this.stop = undefined;
      document.removeEventListener('pointermove', move, true);
      document.removeEventListener('pointerup', end, true);
      document.removeEventListener('pointercancel', end, true);
      document.removeEventListener('selectstart', select, true);
      document.removeEventListener('scroll', finish, true);
      handle.removeEventListener('lostpointercapture', lost);
      window.removeEventListener('blur', finish);
      window.removeEventListener('resize', finish);
      observer?.disconnect();
      panel.removeAttribute('data-t-drawer-resizing');
      if (handle.hasPointerCapture(pointer)) handle.releasePointerCapture(pointer);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointer) return;
      if (!e.buttons) { finish(); return; }
      e.preventDefault();
      change({ e, size: clamp(start + direction * ((horizontal ? e.clientX : e.clientY) - coordinate) / scale) });
    };
    const end = (e: PointerEvent) => { if (e.pointerId === pointer) finish(); };
    const lost = (e: PointerEvent) => { if (e.pointerId === pointer) finish(); };
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(() => {
      const current = frame.getBoundingClientRect();
      if (Math.abs(current.width - rect.width) > .5 || Math.abs(current.height - rect.height) > .5) finish();
    });
    this.stop = finish;
    event.preventDefault(); event.stopPropagation();
    handle.focus({ preventScroll: true });
    panel.setAttribute('data-t-drawer-resizing', '');
    document.addEventListener('pointermove', move, true);
    document.addEventListener('pointerup', end, true);
    document.addEventListener('pointercancel', end, true);
    document.addEventListener('selectstart', select, true);
    document.addEventListener('scroll', finish, true);
    handle.addEventListener('lostpointercapture', lost);
    window.addEventListener('blur', finish);
    window.addEventListener('resize', finish);
    observer?.observe(frame);
    try { handle.setPointerCapture(pointer); } catch { /* Document listeners also cover capture-unavailable environments. */ }
    // Freeze percentage sizes to local pixels without emitting a synthetic move event.
    panel.style[horizontal ? 'width' : 'height'] = `${start}px`;
    freeze(start);
  }
}
