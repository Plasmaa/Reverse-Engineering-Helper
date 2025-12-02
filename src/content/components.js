/**
 * Analyzes the DOM for common UI components.
 */
export const analyzeComponents = () => {
    const components = {
        buttons: document.querySelectorAll('button, a.btn, a[class*="button"]').length,
        inputs: document.querySelectorAll('input:not([type="hidden"])').length,
        forms: document.querySelectorAll('form').length,
        modals: document.querySelectorAll('[class*="modal"], [class*="dialog"], [role="dialog"]').length,
        navbars: document.querySelectorAll('nav, [class*="nav"], [class*="header"]').length,
        tables: document.querySelectorAll('table').length,
        lists: document.querySelectorAll('ul, ol').length,
        iframes: document.querySelectorAll('iframe').length,
        videos: document.querySelectorAll('video').length,
    };
    return components;
};
