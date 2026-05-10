import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Stagger-reveal any element with [data-reveal] when it enters viewport.
 * Children of [data-reveal-stagger] reveal one by one.
 */
export function initRevealAnimations() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document
      .querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-stagger] > *')
      .forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    return;
  }

  document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 32 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );
  });

  document
    .querySelectorAll<HTMLElement>('[data-reveal-stagger]')
    .forEach((parent) => {
      const children = Array.from(parent.children) as HTMLElement[];
      gsap.fromTo(
        children,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.08,
          scrollTrigger: {
            trigger: parent,
            start: 'top 85%',
            toggleActions: 'play none none none',
          },
        }
      );
    });

  // Dashed connector line draw on "How it works"
  document
    .querySelectorAll<SVGPathElement>('[data-draw-line]')
    .forEach((path, i) => {
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 0.6,
        ease: 'power2.out',
        delay: i * 0.15,
        scrollTrigger: {
          trigger: path,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      });
    });
}

export function refreshScrollTriggers() {
  ScrollTrigger.refresh();
}
