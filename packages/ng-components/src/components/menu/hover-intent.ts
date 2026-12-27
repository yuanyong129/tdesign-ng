/**
 * 多级弹出菜单的鼠标斜向意图判定。
 *
 * 与 tdesign-vue-next@1.21.1（PR #7040）的 `createSafeTriangle` 及配套几何函数
 * （`getHoverLevel` / `triangleToEdge` / `corridor` / `returnTarget`）对齐：
 * 指针从当前菜单项移向子菜单或返回父级时，如果落点穿过「安全三角形」，
 * 就短暂保护当前层级，避免途经同级菜单项或面板间隙时误切、误关弹层。
 * 这里只做 DOM 与事件计算，不依赖 Vue / Angular，便于单测覆盖纯几何部分。
 */

export interface HoverPoint {
  clientX: number;
  clientY: number;
}

export interface HoverRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface SafeTriangleNeighbors {
  back?: Element | null;
  forward?: Element | null;
}

export interface SafeTriangleOptions {
  /** 取节点所在层级（通常是最近的 `ul`，或兜底根元素）。 */
  getLevel?: (item: Element | null | undefined) => Element | null | undefined;
  /** 三角保护区状态变化；用于让复合弹层延迟自身关闭。 */
  onProtectionChange?: (active: boolean, event?: MouseEvent) => void;
  /** 测量前方目标区域；默认直接取目标元素的矩形。 */
  getBounds?: (element: Element) => HoverRect | DOMRect;
  /** 取当前层级对应的弹出方向（right / left / bottom / top）。 */
  getPlacement?: (level: Element) => string | undefined;
}

type PointPredicate = (point: HoverPoint) => boolean;

interface SafeTriangle {
  owner: Element;
  level: Element;
  contains: PointPredicate;
  releaseProtection(event?: MouseEvent): void;
  close(event?: MouseEvent): void;
  defer(item: Element, event: MouseEvent, enter: (event: MouseEvent) => void): boolean;
}

interface SafeTriangleSnapshot {
  owner: Element;
  level: Element;
  contains: PointPredicate;
}

const SIBLING_HOVER_REST_MS = 300;
const triangles = new WeakMap<object, SafeTriangle>();

/** 与上游 `getHoverLevel` 一致：先找所在 `ul`，没有就退到父元素。 */
export function getHoverLevel(item: Element | null | undefined): Element | null | undefined {
  return item?.closest('ul') ?? item?.parentElement;
}

/**
 * 指针是否落在以 `apex` 为顶点、以 `a`/`b` 的连线为底边的三角形内。
 * 上游用 `a`、`b` 同轴的那一维做主轴（相等时取横轴），另一维按比例插值。
 */
export function triangleToEdge(
  apex: [number, number],
  a: [number, number],
  b: [number, number],
): PointPredicate {
  const axis = a[0] === b[0] ? 0 : 1;
  const cross = 1 - axis;
  const distance = a[axis] - apex[axis];
  const lower = Math.min(a[cross], b[cross]) - apex[cross];
  const upper = Math.max(a[cross], b[cross]) - apex[cross];
  return (point: HoverPoint) => {
    const fraction = (point[axis === 0 ? 'clientX' : 'clientY'] - apex[axis]) / distance;
    const offset = point[cross === 0 ? 'clientX' : 'clientY'] - apex[cross];
    return fraction >= 0 && fraction <= 1 && offset >= lower * fraction - 1 && offset <= upper * fraction + 1;
  };
}

/**
 * 指针到目标矩形的「走廊」：目标在指针外侧时，把指针视角可见的矩形两条边
 * 与指针连成两个三角形，指针在走廊内即视为正在径直移向目标。
 */
export function corridor(
  origin: HoverPoint,
  rect: HoverRect,
): PointPredicate | undefined {
  const x = origin.clientX;
  const y = origin.clientY;
  const { left, right, top, bottom } = rect;
  const outsideX = x < left || x > right;
  const outsideY = y < top || y > bottom;
  if (left >= right || top >= bottom || (!outsideX && !outsideY)) return undefined;

  const nearX = x < left ? left : right;
  const nearY = y < top ? top : bottom;
  const boundary: Array<[number, number]> = [];
  if (outsideX) boundary.push([nearX, y < top ? bottom : top]);
  boundary.push([nearX, nearY]);
  if (outsideY) boundary.push([x < left ? right : left, nearY]);

  const apex: [number, number] = [x, y];
  const triangles = boundary.slice(1).map((end, index) => triangleToEdge(apex, boundary[index], end));
  return (point: HoverPoint) => {
    if (!triangles.length) return false;
    const vertex: [number, number] = [point.clientX, point.clientY];
    return triangles.some((contains) => contains({ clientX: vertex[0], clientY: vertex[1] }));
  };
}

/**
 * 返回父级时应指向的区域：从父项靠边的一侧切出一块「深度」区域，
 * 横向父项取宽度的 min(width, max(height, width / 2))，纵向同理。
 */
export function returnTarget(
  item: Pick<Element, 'getBoundingClientRect'> | { getBoundingClientRect(): HoverRect },
  side: string | undefined,
): HoverRect | undefined {
  const { left, right, top, bottom } = item.getBoundingClientRect();
  const width = right - left;
  const height = bottom - top;
  const horizontalDepth = Math.min(width, Math.max(height, width / 2));
  const verticalDepth = Math.min(height, Math.max(width, height / 2));
  switch (side) {
    case 'right':
      return { left: right - horizontalDepth, right, top, bottom };
    case 'left':
      return { left, right: left + horizontalDepth, top, bottom };
    case 'bottom':
      return { left, right, top: bottom - verticalDepth, bottom };
    case 'top':
      return { left, right, top, bottom: top + verticalDepth };
    default:
      return undefined;
  }
}

/**
 * 创建一个作用域内的安全三角形。`scope` 在同一菜单/下拉菜单内共享，
 * 这样从任意一层建立的保护区都能被其它层读到。
 */
export function createSafeTriangle(
  scope: object,
  trigger: () => Element | null | undefined,
  options: SafeTriangleOptions = {},
) {
  const getLevel = options.getLevel ?? getHoverLevel;
  const getBounds = options.getBounds ?? ((element: Element) => element.getBoundingClientRect());
  const getPlacement =
    options.getPlacement ??
    ((level: Element) =>
      level.closest('[data-popper-placement]')?.getAttribute('data-popper-placement')?.split('-')[0]);

  const cancel = (event?: MouseEvent): void => {
    const active = triangles.get(scope);
    if (active && active.owner === trigger()) active.releaseProtection(event);
  };

  const protectOnLeave = (
    level: Element | null | undefined,
    neighbors: SafeTriangleNeighbors,
    origin: MouseEvent | undefined,
    event: MouseEvent,
    onClose: (event?: MouseEvent) => void,
    sourceLeaf?: Element,
  ): boolean => {
    const owner = trigger();
    if (!owner || !origin || !level || !event.relatedTarget) return false;

    const current = triangles.get(scope);
    if (current?.level === level && current.contains(event)) return true;

    const parent = neighbors.back && returnTarget(neighbors.back, getPlacement(level));
    const back = parent && corridor(origin, parent);
    const forward = neighbors.forward && corridor(origin, getBounds(neighbors.forward));
    const contains: PointPredicate = (point) => !!(back?.(point) || forward?.(point));
    if (!contains(event)) return false;

    current?.close(event);

    const doc = owner.ownerDocument;
    const view = doc.defaultView;
    const fromTrigger = getLevel(owner) === level;
    const source = sourceLeaf ?? (fromTrigger ? owner : level);
    // 本地菜单节点不都是 <li>（例如 Angular 宿主 <t-submenu>），
    // 找不到 li 时退回 back 本身，对齐上游「父级 trigger 所在层级」的含义。
    const parentLevel = getLevel(neighbors.back?.closest('li') ?? neighbors.back);

    let deferred: { item: Element; enter: (event: MouseEvent) => void } | undefined;
    let restTimer: ReturnType<typeof setTimeout> | undefined;
    let lastPoint: MouseEvent = event;

    const handlePointer = (event2: MouseEvent): void => {
      const node = event2.target as Node | null;
      const reachedParent = neighbors.back?.contains(node) ?? false;
      if (reachedParent && fromTrigger) {
        triangle.close(event2);
      } else if (
        reachedParent ||
        neighbors.forward?.contains(node) ||
        source.contains(node)
      ) {
        triangle.releaseProtection(event2);
      } else if (event2.type === 'pointerdown' || !contains(event2)) {
        resumeHover(event2);
      } else {
        lastPoint = event2;
        trackSiblingHover(event2);
      }
    };

    function trackSiblingHover(event2: MouseEvent): void {
      clearTimeout(restTimer);
      if (deferred?.item.contains(event2.target as Node | null)) {
        restTimer = setTimeout(() => resumeHover(event2), SIBLING_HOVER_REST_MS);
      }
    }

    function resumeHover(event2: MouseEvent): void {
      triangle.close(event2);
      if (deferred?.item.isConnected && deferred.item.contains(event2.target as Node | null)) {
        deferred.enter(event2);
      }
    }

    const invalidate = (): void => {
      triangle.close(lastPoint);
    };

    const triangle: SafeTriangle = {
      owner,
      level,
      contains,
      releaseProtection(event2?: MouseEvent) {
        clearTimeout(restTimer);
        triangles.delete(scope);
        doc.removeEventListener('mousemove', handlePointer, true);
        doc.removeEventListener('pointerdown', handlePointer, true);
        doc.removeEventListener('mouseleave', invalidate);
        view?.removeEventListener('scroll', invalidate, true);
        view?.removeEventListener('resize', invalidate);
        view?.removeEventListener('blur', invalidate);
        options.onProtectionChange?.(false, event2);
      },
      close(event2?: MouseEvent) {
        triangle.releaseProtection(event2);
        onClose(event2);
      },
      defer(item, event2, enter) {
        if (item === owner || item.contains(neighbors.back ?? null) || !contains(event2)) return false;
        const itemLevel = getLevel(item);
        if (itemLevel !== level && itemLevel !== parentLevel) return false;
        deferred = { item, enter };
        trackSiblingHover(event2);
        return true;
      },
    };

    triangles.set(scope, triangle);
    options.onProtectionChange?.(true, event);
    doc.addEventListener('mousemove', handlePointer, { capture: true, passive: true });
    doc.addEventListener('pointerdown', handlePointer, true);
    doc.addEventListener('mouseleave', invalidate);
    view?.addEventListener('scroll', invalidate, true);
    view?.addEventListener('resize', invalidate);
    view?.addEventListener('blur', invalidate);
    return true;
  };

  return {
    protectOnLeave,
    cancel,
    isActive: () => triangles.has(scope),
    protectsChild(panel: Element | null | undefined, event: MouseEvent): boolean {
      const active: SafeTriangleSnapshot | undefined = triangles.get(scope);
      return !!(active && panel?.contains(active.owner) && active.contains(event));
    },
    defer(event: MouseEvent, enter: (event: MouseEvent) => void): boolean {
      const item = trigger();
      return !!item && (triangles.get(scope)?.defer(item, event, enter) ?? false);
    },
  };
}
