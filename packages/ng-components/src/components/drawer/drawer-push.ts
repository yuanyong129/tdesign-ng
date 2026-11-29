import type { DrawerPlacement } from './drawer.types';

interface MarginLease {
  value: string;
  priority: string;
  base: number;
  written: string;
  owned: boolean;
}
interface PushTarget {
  entries: Map<object, { x: number; y: number }>;
  margins: Map<string, MarginLease>;
}
const targets = new WeakMap<HTMLElement, PushTarget>();

/** Shared additive margins, never cssText: unrelated styles and external replacements survive. */
function updateTarget(target: HTMLElement, key: object, offset: { x: number; y: number } | null): void {
  let record = targets.get(target);
  if (!record) {
    if (!offset) return;
    record = { entries: new Map(), margins: new Map() };
    targets.set(target, record);
  }
  if (offset) record.entries.set(key, offset);
  else record.entries.delete(key);
  let x = 0, y = 0;
  for (const entry of record.entries.values()) { x += entry.x; y += entry.y; }
  const deltas = [['margin-left', x], ['margin-right', -x], ['margin-top', y], ['margin-bottom', -y]] as const;
  const computed = target.ownerDocument.defaultView?.getComputedStyle(target);
  const bases = new Map(deltas.map(([property]) => [property, Number.parseFloat(computed?.getPropertyValue(property) ?? '') || 0]));
  for (const [property, delta] of deltas) {
    if (!record.margins.has(property) && delta) {
      const value = target.style.getPropertyValue(property), priority = target.style.getPropertyPriority(property);
      const base = bases.get(property)!;
      record.margins.set(property, { value, priority, base, written: value, owned: true });
    }
  }
  // Losing either side releases the whole axis: half compensation can feed percentage sizes back into layout.
  for (const axis of [deltas.slice(0, 2), deltas.slice(2)]) {
    for (const [property] of axis) {
      const lease = record.margins.get(property);
      if (lease && (target.style.getPropertyValue(property) !== lease.written || target.style.getPropertyPriority(property) !== lease.priority)) lease.owned = false;
    }
    const released = axis.some(([property]) => record.margins.get(property)?.owned === false);
    for (const [property, delta] of axis) {
      const lease = record.margins.get(property);
      if (!lease?.owned) continue;
      // Opposite margins keep the total margin and fluid target width unchanged.
      if (!released && delta) target.style.setProperty(property, `${lease.base + delta}px`, lease.priority);
      else if (lease.value) target.style.setProperty(property, lease.value, lease.priority);
      else target.style.removeProperty(property);
      lease.written = target.style.getPropertyValue(property);
      if (released) lease.owned = false;
    }
  }
  if (!record.entries.size) targets.delete(target);
}

/** Push the business attachment target, never the library's private overlay container. */
export class DrawerPush {
  private readonly key = {};
  private target: HTMLElement | null = null;
  private panel: HTMLElement | null = null;
  private placement: DrawerPlacement = 'right';
  private stopWatching?: () => void;

  sync(target: HTMLElement | null, panel: HTMLElement | undefined, placement: DrawerPlacement): void {
    if (!target?.isConnected || !panel?.isConnected) { this.dispose(); return; }
    if (this.target !== target || this.panel !== panel) {
      this.dispose();
      this.target = target; this.panel = panel;
      const window = target.ownerDocument.defaultView;
      const Observer = window?.ResizeObserver;
      const observer = Observer ? new Observer(() => this.update()) : null;
      observer?.observe(panel);
      if (target.parentElement) observer?.observe(target.parentElement);
      window?.addEventListener('resize', this.update);
      this.stopWatching = () => { observer?.disconnect(); window?.removeEventListener('resize', this.update); };
    }
    this.placement = placement;
    this.update();
  }

  private readonly update = (): void => {
    const target = this.target, panel = this.panel;
    if (!target?.isConnected || !panel?.isConnected) { this.dispose(); return; }
    const parent = target.parentElement, parentRect = parent?.getBoundingClientRect();
    const scaleX = parent && parentRect && parent.offsetWidth ? parentRect.width / parent.offsetWidth : 1;
    const scaleY = parent && parentRect && parent.offsetHeight ? parentRect.height / parent.offsetHeight : 1;
    const rect = panel.getBoundingClientRect();
    const size = this.placement === 'left' || this.placement === 'right' ? rect.width / scaleX : rect.height / scaleY;
    if (!Number.isFinite(size) || size < 0) return;
    updateTarget(target, this.key, {
      x: this.placement === 'left' ? size : this.placement === 'right' ? -size : 0,
      y: this.placement === 'top' ? size : this.placement === 'bottom' ? -size : 0,
    });
  };

  dispose(): void {
    this.stopWatching?.(); this.stopWatching = undefined;
    if (this.target) updateTarget(this.target, this.key, null);
    this.target = null; this.panel = null;
  }
}
