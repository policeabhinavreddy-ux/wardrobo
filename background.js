/**
 * Wardrobo — Clean Ambient Background Controller
 * Manages tab-visibility pause/resume for the ambient gradient orbs.
 */

export function initBackground() {
  const bg = document.querySelector(".creative-bg");
  if (!bg) return { setTheme() {} };

  const handleVisibility = () => {
    bg.classList.toggle("is-paused", document.visibilityState === "hidden");
  };

  document.addEventListener("visibilitychange", handleVisibility);
  handleVisibility();

  return {
    setTheme() {
      // Theme colors are driven cleanly via CSS variables (--theme-accent, --brand, --emerald)
    }
  };
}

export const initContinuousBackground = initBackground;
