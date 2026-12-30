import { useEffect } from 'react';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

// offsetTop ignores transforms, so the effect never feeds back into its own measurement.
const pageTop = (el: HTMLElement) => {
  let top = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
  return top;
};

/**
 * Drives the scroll depth effect. Every [data-depth] element gets two CSS variables:
 *   --in  1 while it is still below the screen, 0 once it has settled in place
 *   --p   -1 (centre at the top edge of the screen) to 1 (centre at the bottom edge)
 * index.css turns them into transforms. Off for people who ask for reduced motion.
 */
export function useScrollDepth() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-depth]'));
    const visible = new Set<HTMLElement>();
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      // Read everything first, then write, so the browser lays the page out once.
      const values = Array.from(visible, (el) => {
        const top = pageTop(el) - window.scrollY;
        const height = el.offsetHeight;
        return {
          el,
          enter: clamp((top - vh * 0.45) / (vh * 0.55), 0, 1),
          p: clamp((top + height / 2 - vh / 2) / (vh / 2), -1, 1),
        };
      });
      values.forEach(({ el, enter, p }) => {
        el.style.setProperty('--in', enter.toFixed(3));
        el.style.setProperty('--p', p.toFixed(3));
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) visible.add(el);
          else visible.delete(el);
        });
        schedule();
      },
      { rootMargin: '30% 0px' }
    );

    document.documentElement.classList.add('depth-on');
    elements.forEach((el) => observer.observe(el));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      document.documentElement.classList.remove('depth-on');
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);
}
