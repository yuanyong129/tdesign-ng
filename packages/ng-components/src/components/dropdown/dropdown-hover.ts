import { signal, type WritableSignal } from '@angular/core';
import { createSafeTriangle, getHoverLevel } from '../menu/hover-intent';
import type { HoverRect } from '../menu/hover-intent';

const SUBMENU_VERTICAL_TOLERANCE = 8;

interface DropdownHoverItem {
  readonly key: string;
  readonly trigger: Element | null;
  readonly content: Element | null;
  readonly panel: Element | null;
  readonly opened: WritableSignal<boolean>;
  close(): void;
  enter(event: MouseEvent, host?: Element): void;
  move(event: MouseEvent): void;
  leave(event: MouseEvent): void;
  enterPanel(event: MouseEvent): void;
  movePanel(event: MouseEvent): void;
  leavePanel(event: MouseEvent): void;
  leaveLeaf(event: MouseEvent): void;
}

/**
 * TDropdown 多级菜单的 hover 意图控制器，移植自 tdesign-vue-next@1.21.1 的
 * `useDropdownHover`。上游用 Vue ref 保存触发项 / 内容 / 子面板，这里用 DOM
 * 查询在进入菜单项时解析；展开状态用 Angular signal，便于 OnPush 模板更新。
 */
export class DropdownHoverController {
  private readonly scope = {};
  private readonly items = new Map<string, DropdownHoverItem>();
  private readonly branches = new Map<Element, DropdownHoverItem>();
  private readonly direction: () => string;
  private readonly onProtectionChange: (active: boolean, event?: MouseEvent) => void;
  private readonly getRoot: () => Element | null;

  constructor(
    direction: () => string,
    onProtectionChange: (active: boolean, event?: MouseEvent) => void,
    getRoot: () => Element | null,
  ) {
    this.direction = direction;
    this.onProtectionChange = onProtectionChange;
    this.getRoot = getRoot;
  }

  /** 根元素（`.t-dropdown__menu`）或最近的 `ul` 视为一个 hover 层级。 */
  private readonly getLevel = (item: Element | null | undefined): Element | null | undefined => {
    const level = item?.closest('ul');
    const root = this.getRoot();
    // 本地根菜单是 div，若下拉菜单被放在外部 ul 内，不要把页面里的 ul 误当层级。
    return level && (!root || root.contains(level)) ? level : root;
  };

  /** 模板渲染时按 index path 创建 / 复用状态，并返回是否展开。 */
  opened(key: string, parentKey: string | undefined, disabled: boolean): boolean {
    return this.getItem(key, parentKey, disabled).opened();
  }

  enter(key: string, parentKey: string | undefined, disabled: boolean, event: MouseEvent): void {
    this.getItem(key, parentKey, disabled).enter(event);
  }

  move(key: string, parentKey: string | undefined, disabled: boolean, event: MouseEvent): void {
    this.getItem(key, parentKey, disabled).move(event);
  }

  leave(key: string, parentKey: string | undefined, disabled: boolean, event: MouseEvent): void {
    this.getItem(key, parentKey, disabled).leave(event);
  }

  enterPanel(key: string, parentKey: string | undefined, event: MouseEvent): void {
    this.getItem(key, parentKey, false).enterPanel(event);
  }

  movePanel(key: string, parentKey: string | undefined, event: MouseEvent): void {
    this.getItem(key, parentKey, false).movePanel(event);
  }

  leavePanel(key: string, parentKey: string | undefined, event: MouseEvent): void {
    this.getItem(key, parentKey, false).leavePanel(event);
  }

  leaveLeaf(key: string, parentKey: string | undefined, event: MouseEvent): void {
    this.getItem(key, parentKey, false).leaveLeaf(event);
  }

  reset(): void {
    this.items.forEach((item) => item.close());
    this.items.clear();
    this.branches.clear();
  }

  private readonly getBounds = (element: Element): HoverRect => {
    const rect = (element.parentElement ?? element).getBoundingClientRect();
    return {
      left: rect.left,
      right: rect.right,
      top: rect.top - SUBMENU_VERTICAL_TOLERANCE,
      bottom: rect.bottom + SUBMENU_VERTICAL_TOLERANCE,
    };
  };

  private getItem(key: string, parentKey: string | undefined, disabled: boolean): DropdownHoverItem {
    const existing = this.items.get(key);
    if (existing) return existing;

    const opened = signal(false);
    const parent = parentKey ? this.items.get(parentKey) : undefined;
    let trigger: Element | null = null;
    let content: Element | null = null;
    let panel: Element | null = null;
    let triggerPoint: MouseEvent | undefined;
    let panelPoint: MouseEvent | undefined;

    const state: DropdownHoverItem = {
      key,
      get trigger() {
        return trigger;
      },
      get content() {
        return content;
      },
      get panel() {
        return panel;
      },
      opened,
      close: () => {
        const child = panel ? this.branches.get(panel) : undefined;
        child?.close();
        path.cancel();
        const level = this.getLevel(trigger);
        if (level && this.branches.get(level) === item) this.branches.delete(level);
        opened.set(false);
      },
      enter: (event, host) => {
        if (disabled) return;
        trigger = this.resolveTrigger(event, host);
        if (!trigger) return;
        content = trigger.querySelector('.t-dropdown__item-content');
        panel = trigger.querySelector('.t-dropdown__submenu > ul');
        triggerPoint = event;
        if (path.defer(event, (deferredEvent) => item.enter(deferredEvent))) return;

        const level = this.getLevel(trigger);
        if (!level) return;
        const previous = this.branches.get(level);
        if (previous && previous !== item) previous.close();
        if (panel) {
          opened.set(true);
          this.branches.set(level, item);
        }
      },
      move: (event) => {
        const leaf = event.target instanceof Element ? event.target.closest('li') : null;
        if (leaf === trigger) triggerPoint = event;
      },
      leave: (event) => {
        const next = event.relatedTarget as Node | null;
        if (!opened() || panel?.contains(next) || path.protectsChild(panel, event)) return;
        if (
          !path.protectOnLeave(
            this.getLevel(trigger),
            { back: parent?.content ?? null, forward: panel },
            triggerPoint,
            event,
            closeOutside,
          )
        ) {
          closeOutside(event);
        }
      },
      enterPanel: (event) => {
        panelPoint = event;
        path.cancel(event);
      },
      movePanel: (event) => {
        const leaf = event.target instanceof Element ? event.target.closest('li') : null;
        if (!leaf || !panel?.contains(leaf) || this.getLevel(leaf) === panel) panelPoint = event;
      },
      leavePanel: (event) => {
        const next = event.relatedTarget as Node | null;
        if (!opened() || panel?.contains(next)) return;
        const child = panel ? this.branches.get(panel) : undefined;
        if (child?.panel?.contains(next) || path.protectsChild(panel, event)) return;
        if (
          !path.protectOnLeave(
            panel,
            { back: content, forward: child?.panel ?? null },
            panelPoint,
            event,
            closeOutside,
          )
        ) {
          closeOutside(event);
        }
      },
      leaveLeaf: (event) => {
        const leaf = event.target instanceof Element ? event.target.closest('li') : null;
        const next = event.relatedTarget as Node | null;
        if (
          !leaf ||
          !panel?.contains(next) ||
          this.getLevel(leaf) !== panel ||
          leaf.contains(next) ||
          this.branches.get(panel)?.trigger === leaf ||
          path.isActive()
        ) {
          return;
        }
        path.protectOnLeave(panel, { back: content }, panelPoint, event, closeOutside, leaf);
      },
    };

    const path = createSafeTriangle(this.scope, () => trigger, {
      getLevel: this.getLevel,
      onProtectionChange: this.onProtectionChange,
      getPlacement: () => this.direction(),
      getBounds: this.getBounds,
    });

    const closeOutside = (event?: MouseEvent): void => {
      if (!event) {
        state.close();
        return;
      }
      const leaving = event.type === 'mouseleave' || event.type === 'mouseout';
      const target = leaving ? event.relatedTarget : event.target;
      if (panel?.contains(target as Node | null) || trigger?.contains(target as Node | null)) return;
      state.close();
      parent?.leavePanel(event);
    };

    const item: DropdownHoverItem = state;
    this.items.set(key, item);
    return item;
  }

  /**
   * 进入时取当前项根 `li`：普通事件用宿主内第一个 li，安全三角形延迟恢复时
   * 事件源是 document 的 mousemove，此时回退到 event.target 最近的 li。
   */
  private resolveTrigger(event: MouseEvent, host?: Element): Element | null {
    const current = event.currentTarget;
    if (current instanceof Element && current.matches('t-dropdown-item')) {
      return current.querySelector(':scope > li') ?? current;
    }
    const target = event.target;
    if (target instanceof Element) {
      const leaf = target.closest('li');
      if (leaf) return leaf;
    }
    return host?.querySelector('li') ?? null;
  }
}
