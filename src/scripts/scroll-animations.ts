/**
 * Scroll-triggered reveal animations were removed. Hiding content until
 * the user scrolls to it adds friction without value — every section
 * should be visible from the start.
 *
 * If a future visual moment genuinely benefits from a scroll trigger
 * (e.g. a single hero stat counter), wire it in deliberately rather
 * than as a blanket "fade everything in" pattern.
 */

export function initRevealAnimations() {
  // no-op — content is visible by default in CSS
}

export function refreshScrollTriggers() {
  // no-op
}
