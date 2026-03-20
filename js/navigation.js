/**
 * navigation.ts — Simple navigation helpers for static pages
 * Used to highlight current page or handle programmatic redirects (e.g. after save).
 */
/**
 * Navigate to a relative path (for GitHub Pages, same origin).
 * Use for in-app links so we stay in the same tab.
 */
export function goTo(path) {
    window.location.href = path;
}
/**
 * Set "current" class on the nav link that matches the current page path.
 * Call from each page with its own path (e.g. "ellipse.html").
 */
export function setActiveNav(currentPath) {
    const links = document.querySelectorAll("[data-nav]");
    links.forEach((a) => {
        const href = a.getAttribute("href") || "";
        if (href === currentPath || href.endsWith(currentPath)) {
            a.classList.add("nav-link--active");
            a.setAttribute("aria-current", "page");
        }
        else {
            a.classList.remove("nav-link--active");
            a.removeAttribute("aria-current");
        }
    });
}
