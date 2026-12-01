/**
 * Splits the blocks of a column into pages. Blocks are never cut: one that does
 * not fit starts the next page, and one taller than a whole page gets a page to
 * itself.
 */
export function paginate(
  heights: number[],
  firstCapacity: number,
  nextCapacity: number,
): number[][] {
  const pages: number[][] = [[]];
  let used = 0;
  heights.forEach((height, index) => {
    const first = pages.length === 1;
    const capacity = first ? firstCapacity : nextCapacity;
    const page = pages[pages.length - 1];
    // An empty first page is left empty when a later one has more room.
    const roomElsewhere = first && height <= nextCapacity;
    if (used + height > capacity && (page.length || roomElsewhere)) {
      pages.push([index]);
      used = height;
    } else {
      page.push(index);
      used += height;
    }
  });
  return pages;
}
