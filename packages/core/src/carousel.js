// The track remains a native scroller. Only buttons, arrow navigation and range text are enhanced.
const edgeTolerance = 2;

function formatPosition(first, last, total) {
  return `${first === last ? first : `${first}–${last}`} of ${total}`;
}

/**
 * Enhance a carousel once its markup is mounted. Returns a cleanup function.
 * formatRange receives one-based first and last visible positions and the slide count.
 */
export function enhanceCarousel(root, { formatRange = formatPosition } = {}) {
  const track = root.querySelector('.om-carousel__track');
  const controls = root.querySelector('.om-carousel__controls');
  const previous = controls?.querySelector('[data-om-carousel-prev]');
  const next = controls?.querySelector('[data-om-carousel-next]');
  const position = controls?.querySelector('.om-carousel__position');
  const slides = track?.querySelectorAll(':scope > .om-carousel__slide');
  if (!track || !previous || !next || !position || !slides?.length) return () => {};

  const view = root.ownerDocument.defaultView;
  const controller = new view.AbortController();
  const { signal } = controller;

  function measure() {
    const rtl = view.getComputedStyle(track).direction === 'rtl';
    const bounds = track.getBoundingClientRect();
    const left = bounds.left + track.clientLeft;
    const right = left + track.clientWidth;
    const padding = parseFloat(view.getComputedStyle(track).scrollPaddingInlineStart) || 0;
    const start = rtl ? right - padding : left + padding;
    const cards = Array.from(slides, (slide) => slide.getBoundingClientRect());
    return { rtl, left, right, start, cards };
  }

  function update() {
    const max = track.scrollWidth - track.clientWidth;
    const offset = Math.abs(track.scrollLeft);
    previous.setAttribute('aria-disabled', String(offset <= edgeTolerance));
    next.setAttribute('aria-disabled', String(max - offset <= edgeTolerance));
    const { left, right, cards } = measure();
    const visible = [];
    let mostVisible = 0;
    let overlap = 0;
    cards.forEach((card, i) => {
      const width = Math.min(right, card.right) - Math.max(left, card.left);
      if (width > overlap) {
        overlap = width;
        mostVisible = i;
      }
      if (
        card.width > 0 &&
        card.left >= left - edgeTolerance &&
        card.right <= right + edgeTolerance
      ) {
        visible.push(i + 1);
      }
    });
    const text = formatRange(
      visible[0] ?? mostVisible + 1,
      visible.at(-1) ?? mostVisible + 1,
      slides.length,
    );
    if (position.textContent !== text) position.textContent = text;
  }

  function move(direction) {
    const button = direction < 0 ? previous : next;
    if (button.getAttribute('aria-disabled') === 'true') return;
    const { rtl, start, cards } = measure();
    const offsets = cards.map((card) => (rtl ? card.right : card.left) - start);
    const current = offsets.reduce(
      (closest, offset, i) => (Math.abs(offset) < Math.abs(offsets[closest]) ? i : closest),
      0,
    );
    const target = Math.max(0, Math.min(slides.length - 1, current + direction));
    track.scrollBy({ left: offsets[target], behavior: 'instant' });
    update();
  }

  function onKeydown(event) {
    if (
      event.defaultPrevented ||
      event.target !== track ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      !['ArrowLeft', 'ArrowRight'].includes(event.key)
    )
      return;
    event.preventDefault();
    const rtl = view.getComputedStyle(track).direction === 'rtl';
    move((event.key === 'ArrowRight') !== rtl ? 1 : -1);
  }

  previous.addEventListener('click', () => move(-1), { signal });
  next.addEventListener('click', () => move(1), { signal });
  track.addEventListener('keydown', onKeydown, { signal });
  track.addEventListener('scroll', update, { passive: true, signal });

  const resizeObserver = view.ResizeObserver ? new view.ResizeObserver(update) : null;
  if (resizeObserver) resizeObserver.observe(track);
  else view.addEventListener('resize', update, { signal });
  update();
  controls.hidden = false;

  return () => {
    controller.abort();
    resizeObserver?.disconnect();
    controls.hidden = true;
  };
}
