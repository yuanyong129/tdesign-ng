/**
 * 把 `currentIndex` 处的元素移动到 `targetIndex`（与 TDesign 上游的 swapDragArrayElement 同语义）。
 * 不修改原数组；`targetIndex - currentIndex > 0` 时先插到目标之后，保证向前 / 向后拖动落点一致。
 */
export function swapDragArrayElement<T>(data: readonly T[], currentIndex: number, targetIndex: number): T[] {
  const newData = [...data];
  if (targetIndex > currentIndex) {
    newData.splice(targetIndex + 1, 0, newData[currentIndex]);
    newData.splice(currentIndex, 1);
  } else {
    newData.splice(targetIndex, 0, newData[currentIndex]);
    newData.splice(currentIndex + 1, 1);
  }
  return newData;
}
