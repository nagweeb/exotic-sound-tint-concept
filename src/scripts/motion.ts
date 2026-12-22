/** Scroll arrivals and the phone action bar. */
const root = document.documentElement;

if (root.classList.contains('motion')) {
  const arrive = new IntersectionObserver(
    (entries) => {
      let turn = 0;
      for (const { isIntersecting, boundingClientRect, target } of entries) {
        // Anything already scrolled past is shown too, so a fast scroll never leaves gaps.
        if (!isIntersecting && boundingClientRect.top > 0) continue;
        (target as HTMLElement).style.setProperty('--wait', `${isIntersecting ? Math.min(turn++, 5) * 80 : 0}ms`);
        target.setAttribute('data-in', '');
        arrive.unobserve(target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  document.querySelectorAll('[data-rise]').forEach((element) => arrive.observe(element));

  const read = new IntersectionObserver(
    (entries) => entries.forEach((entry) => (entry.isIntersecting || entry.boundingClientRect.top < 0) && entry.target.setAttribute('data-in', '')),
    { rootMargin: '0px 0px -30% 0px' },
  );
  document.querySelectorAll('.statement span').forEach((element) => read.observe(element));
  root.setAttribute('data-motion-ready', '');
}

const actions = document.querySelector<HTMLElement>('[data-actions]');
if (actions) {
  const footer = document.querySelector('body > footer')!;
  const update = () => actions.toggleAttribute('data-on', scrollY > innerHeight * 0.7 && footer.getBoundingClientRect().top > innerHeight - 40);
  update();
  addEventListener('scroll', update, { passive: true });
}
