import { signal } from '@angular/core';
import type { BlockScrollStrategy } from '@angular/cdk/overlay';

export interface DialogLayer { key: object; zIndex: number; element: () => HTMLElement | null; scope?: HTMLElement | null; }
const stacks = new WeakMap<Document, ReturnType<typeof createStack>>();
function createStack() { return signal<DialogLayer[]>([]); }
export function dialogStack(document: Document) {
  let stack = stacks.get(document);
  if (!stack) { stack = createStack(); stacks.set(document, stack); }
  return stack;
}
export const handledDialogKeys = new WeakSet<KeyboardEvent>();

/** Capture Escape across editors that stop bubbling; a task lets native target handlers run first. */
export function listenOverlayKeys(document: Document, handle: (event: KeyboardEvent) => void): () => void {
  let active = true;
  const pending = new Set<ReturnType<typeof setTimeout>>();
  const isEscape = (event: KeyboardEvent) => event.key === 'Escape' || event.code === 'Escape';
  const capture = (event: KeyboardEvent) => {
    if (!isEscape(event)) return;
    const timer = setTimeout(() => { pending.delete(timer); if (active) handle(event); }, 0);
    pending.add(timer);
  };
  const bubble = (event: KeyboardEvent) => { if (!isEscape(event)) handle(event); };
  document.addEventListener('keydown', capture, true);
  document.addEventListener('keydown', bubble);
  return () => {
    active = false;
    document.removeEventListener('keydown', capture, true); document.removeEventListener('keydown', bubble);
    pending.forEach(timer => clearTimeout(timer)); pending.clear();
  };
}

const locks = new WeakMap<Document, { count: number; strategy: BlockScrollStrategy | null }>();
/** Share one CDK strategy across Dialog/Drawer instances, preserving an existing external lock. */
export function lockDialogScroll(document: Document, create: () => BlockScrollStrategy): () => void {
  let lock = locks.get(document);
  if (!lock) {
    const strategy = document.documentElement.classList.contains('cdk-global-scrollblock') ? null : create();
    strategy?.attach(); strategy?.enable();
    lock = { count: 0, strategy }; locks.set(document, lock);
  }
  lock.count++;
  const acquired = lock;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--acquired.count) return;
    acquired.strategy?.disable(); locks.delete(document);
  };
}
