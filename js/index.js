/**
 * index.ts — Welcome page
 * Optional: restore saved eye preference for consistency across pages.
 * No required init; page is static with link to how-it-works.
 */
import { loadData } from "./storage.js";
(function initWelcome() {
    const data = loadData();
    const el = document.getElementById("saved-count");
    if (el)
        el.textContent = String(data.savedTests);
})();
