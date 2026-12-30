// The nav stays plain HTML. This only adds a labelled toggle below the md breakpoint.
/**
 * Enhance a site header once its markup is mounted. Returns a cleanup function.
 * Expects a [data-om-site-header-toggle] button whose aria-controls names the nav element.
 */
export function enhanceSiteHeader(root) {
  const toggle = root.querySelector('[data-om-site-header-toggle]');
  const nav = toggle && root.ownerDocument.getElementById(toggle.getAttribute('aria-controls'));
  if (!toggle || !nav) return () => {};

  const view = root.ownerDocument.defaultView;
  const controller = new view.AbortController();
  const { signal } = controller;

  function setOpen(open, restoreFocus = false) {
    root.toggleAttribute('data-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (!open && restoreFocus) toggle.focus();
  }

  root.setAttribute('data-enhanced', '');
  toggle.hidden = false;
  setOpen(false);

  toggle.addEventListener('click', () => setOpen(!root.hasAttribute('data-open')), { signal });
  root.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape' || !root.hasAttribute('data-open')) return;
      event.preventDefault();
      setOpen(false, root.contains(root.ownerDocument.activeElement));
    },
    { signal },
  );

  return () => {
    controller.abort();
    root.removeAttribute('data-enhanced');
    root.removeAttribute('data-open');
    toggle.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  };
}
