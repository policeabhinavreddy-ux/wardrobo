/**
 * Wardrobo — Application Entry Point
 * Bootstraps ui.js and the 15-second intro screen once the DOM is ready.
 */
import { initApp } from "./ui.js";
import { initIntro } from "./intro.js";

document.addEventListener("DOMContentLoaded", () => {
  initApp();
  initIntro({
    replayTriggerEl: document.getElementById("btn-replay-intro"),
    extraTriggerEls: [document.getElementById("btn-header-intro")]
  });
});
