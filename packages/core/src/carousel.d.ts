export interface CarouselOptions {
  /** Format the one-based inclusive range of visible cards. */
  formatRange?: (first: number, last: number, total: number) => string;
}

/** Enhance a mounted carousel. Call the returned function before replacing or unmounting it. */
export function enhanceCarousel(root: HTMLElement, options?: CarouselOptions): () => void;
