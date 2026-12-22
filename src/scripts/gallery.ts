/** Lets the browser carry pictures from one arrangement to the next, where it can and motion is welcome. */
const morph = (change: () => void | Promise<void>) =>
  'startViewTransition' in document && !matchMedia('(prefers-reduced-motion: reduce)').matches ? document.startViewTransition(change).finished : Promise.resolve(change());
const grid = document.querySelector<HTMLElement>('[data-grid]')!;
const items = [...grid.querySelectorAll<HTMLLIElement>('li[data-tags]')];
const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
const count = document.querySelector<HTMLElement>('[data-count]')!;
const shown = () => items.filter((item) => !item.hidden);

function filter(button: HTMLButtonElement) {
    const tag = button.dataset.filter!;
    buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
    for (const item of items) {
      item.removeAttribute('data-shown');
      item.hidden = tag !== '' && !item.dataset.tags!.split(' ').includes(tag);
      void item.offsetWidth;
      item.setAttribute('data-shown', '');
    }
    count.textContent = `${shown().length} photos`;
}
for (const button of buttons)
  button.addEventListener('click', () => {
    // Only pictures on screen before or after the change take part.
    const name = (on: boolean) => items.forEach((item) => {
      const { top, bottom } = item.getBoundingClientRect();
      item.style.viewTransitionName = on && !item.hidden && bottom > 0 && top < innerHeight ? `shot-${item.id}` : '';
    });
    name(true);
    morph(() => {
      filter(button);
      name(true);
    }).finally(() => name(false));
    // The address keeps the filter, so a filtered view can be shared.
    history.replaceState(null, '', button.dataset.filter ? `?show=${button.dataset.filter}` : location.pathname);
  });
const asked = buttons.find((button) => button.dataset.filter && button.dataset.filter === new URLSearchParams(location.search).get('show'));
if (asked) filter(asked);

const box = document.querySelector<HTMLDialogElement>('[data-box]')!;
const image = box.querySelector<HTMLImageElement>('[data-box-image]')!;
let at = 0;
function show(index: number) {
  const list = shown();
  at = (index + list.length) % list.length;
  const link = list[at].querySelector<HTMLAnchorElement>('[data-large]')!;
  image.removeAttribute('data-in');
  image.src = link.href;
  image.alt = link.dataset.alt!;
  image.width = Number(link.dataset.w);
  image.height = Number(link.dataset.h);
  void image.offsetWidth;
  image.setAttribute('data-in', '');
  box.querySelector('[data-box-title]')!.textContent = link.dataset.title!;
  box.querySelector('[data-box-count]')!.textContent = `${at + 1} of ${list.length}`;
  new Image().src = list[(at + 1) % list.length].querySelector<HTMLAnchorElement>('[data-large]')!.href;
}
grid.addEventListener('click', (event) => {
  const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('[data-large]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
  event.preventDefault();
  const thumb = link.querySelector<HTMLElement>('img')!;
  const large = new Image();
  large.src = link.href;
  // The large file gets a moment to arrive, then the thumbnail opens into it.
  Promise.race([large.decode().catch(() => {}), new Promise((done) => setTimeout(done, 250))]).then(() => {
    if (box.open) return;
    thumb.style.viewTransitionName = 'shot';
    morph(() => {
      thumb.style.viewTransitionName = '';
      image.style.viewTransitionName = 'shot';
      show(shown().indexOf(link.closest('li')!));
      box.showModal();
      document.documentElement.style.overflow = 'hidden';
    }).finally(() => (image.style.viewTransitionName = ''));
  });
});
box.querySelector('[data-prev]')!.addEventListener('click', () => show(at - 1));
box.querySelector('[data-next]')!.addEventListener('click', () => show(at + 1));
box.querySelector('[data-close]')!.addEventListener('click', () => box.close());
box.addEventListener('click', (event) => (event.target as HTMLElement).tagName === 'FIGURE' && box.close());
box.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') show(at - 1);
  if (event.key === 'ArrowRight') show(at + 1);
});
box.addEventListener('close', () => {
  document.documentElement.style.overflow = '';
  shown()[at]?.querySelector<HTMLAnchorElement>('a')?.focus();
});
let startX = 0;
let startY = 0;
let touches = 0;
box.addEventListener('touchstart', (event) => {
  touches = event.touches.length;
  startX = event.touches[0].clientX;
  startY = event.touches[0].clientY;
}, { passive: true });
box.addEventListener('touchend', (event) => {
  const dx = event.changedTouches[0].clientX - startX;
  const dy = event.changedTouches[0].clientY - startY;
  if (touches === 1 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + (dx < 0 ? 1 : -1));
});
