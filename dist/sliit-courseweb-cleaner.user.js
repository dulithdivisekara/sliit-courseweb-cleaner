// ==UserScript==
// @name         SLIIT Courseweb Module Cleaner
// @namespace    http://tampermonkey.net/
// @version      7.5.1
// @description  A professional, context-aware module filter and dark theme for SLIIT Courseweb.
// @author       Dulith Divisekara
// @match        *://courseweb.sliit.lk/*
// @run-at       document-start
// @updateURL    https://github.com/dulithdivisekara/sliit-courseweb-cleaner/raw/refs/heads/main/dist/sliit-courseweb-cleaner.user.js
// @downloadURL  https://github.com/dulithdivisekara/sliit-courseweb-cleaner/raw/refs/heads/main/dist/sliit-courseweb-cleaner.user.js
// @require      https://cdn.jsdelivr.net/npm/darkreader@4.9.133/darkreader.min.js
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @grant        GM_addStyle
// ==/UserScript==

let darkReaderInitialized = false;
let darkReaderActive = false;
let preloadFallbackTimer = null;
let isMutatingDOM = false;
let isCleaning = false;

function setDarkReaderSheetsDisabled(disabled) {
    document.querySelectorAll('style.darkreader').forEach((el) => {
        if (el.sheet) el.sheet.disabled = disabled;
        el.disabled = disabled;
    });
    if (document.documentElement) {
        if (disabled) document.documentElement.removeAttribute('data-darkreader-scheme');
        else document.documentElement.setAttribute('data-darkreader-scheme', 'dark');
    }
}

function applyDarkReader(isDark) {
    if (typeof DarkReader === 'undefined') return;
    const nextDark = Boolean(isDark);
    if (nextDark === darkReaderActive) return;
    darkReaderActive = nextDark;
    if (!nextDark) {
        setDarkReaderSheetsDisabled(true);
        return;
    }
    if (darkReaderInitialized) {
        setDarkReaderSheetsDisabled(false);
        return;
    }
    darkReaderInitialized = true;
    DarkReader.enable({
        brightness: 100,
        contrast: 95,
        sepia: 0
    }, {
            css: `
                #sliit-filter-btn { background-color: #f7b924 !important; color: #212529 !important; border: none !important; }
                #sliit-filter-btn:hover { background-color: #e5a919 !important; }
                #sliit-filter-btn svg { stroke: #212529 !important; }
                #sliit-filter-overlay { background: rgba(0, 0, 0, 0.28) !important; }
                #sliit-filter-overlay.sf-welcome-backdrop { background: rgba(0, 0, 0, 0.65) !important; }
                .sf-modal-container.sf-dark-theme { background-color: #1e1e1e !important; color: #f8f9fa !important; border-top-color: #f7b924 !important; }
                #sliit-filter-modal.sf-side-panel.sf-dark-theme { background-color: #1e1e1e !important; color: #f8f9fa !important; border-left-color: #f7b924 !important; border-top: none !important; }
                .sf-dark-theme h3, .sf-dark-theme .sf-welcome-header h3 { color: #f8f9fa !important; }
                .sf-dark-theme .sf-toggle-label { color: #e9ecef !important; }
                .sf-dark-theme .sf-toggle-sub { color: #adb5bd !important; }
                .sf-dark-theme .sf-input-label { color: #ced4da !important; }
                .sf-dark-theme .sf-field-hint { background-color: #26292e !important; color: #f7b924 !important; border-color: #3f444c !important; }
                .sf-dark-theme select, .sf-dark-theme input[type="text"] { background-color: #2b2b2b !important; color: #f8f9fa !important; border-color: #444 !important; }
                .sf-dark-theme select:focus, .sf-dark-theme input[type="text"]:focus { background-color: #333 !important; border-color: #f7b924 !important; }
                .sf-dark-theme .sliit-btn-save { background-color: #f7b924 !important; color: #212529 !important; }
                .sf-dark-theme .sliit-btn-save:hover { background-color: #e5a919 !important; }
                .sf-dark-theme .sliit-btn-cancel { background-color: #333 !important; color: #ced4da !important; }
                .sf-dark-theme .sliit-btn-cancel:hover { background-color: #444 !important; }
                .sf-dark-theme .sf-footer a { color: #f7b924 !important; }
                #header-logo .logo img, #loginlogo img, #logoimage { filter: invert(1) !important; mix-blend-mode: screen !important; }
                select, option, .dropdown-menu { color-scheme: dark !important; }
                :is([data-darkreader-inline-bgcolor][style*="255, 207, 53"], [data-darkreader-inline-bgcolor][style*="ffcf35" i], [data-darkreader-inline-bgcolor][style*="255, 255, 0"], [data-darkreader-inline-bgcolor][style*="ffff00" i], [data-darkreader-inline-bgcolor][style*="yellow" i], [data-darkreader-inline-bgcolor][style*="--darkreader-background-ffcf35"], [style*="background-color: rgb(255, 207, 53)"], [style*="background-color: #ffcf35" i], [style*="background-color: rgb(255, 255, 0)"], [style*="background-color: #ffff00" i], [style*="background-color: yellow" i], [style*="background: rgb(255, 207, 53)"], [style*="background: #ffcf35" i], [style*="background: rgb(255, 255, 0)"], [style*="background: #ffff00" i]),
                :is([style*="239, 69, 64"], [style*="ef4540" i], [style*="255, 0, 0"], [style*="red" i]) :is([style*="255, 207, 53"], [style*="ffcf35" i], [style*="255, 255, 0"], [style*="yellow" i]),
                :is([style*="255, 207, 53"], [style*="ffcf35" i], [style*="255, 255, 0"], [style*="yellow" i]) :is([style*="239, 69, 64"], [style*="ef4540" i], [style*="255, 0, 0"], [style*="red" i]),
                :is([style*="239, 69, 64"], [style*="ef4540" i], [style*="255, 0, 0"], [style*="red" i]):is([style*="255, 207, 53"], [style*="ffcf35" i], [style*="255, 255, 0"], [style*="yellow" i]) { background-color: #f7b924 !important; color: #141517 !important; padding: 1px 5px !important; border-radius: 3px !important; box-decoration-break: clone !important; -webkit-box-decoration-break: clone !important; text-decoration-color: #141517 !important; }
                :is([data-darkreader-inline-bgcolor][style*="255, 207, 53"], [data-darkreader-inline-bgcolor][style*="ffcf35" i], [data-darkreader-inline-bgcolor][style*="255, 255, 0"], [data-darkreader-inline-bgcolor][style*="ffff00" i], [data-darkreader-inline-bgcolor][style*="yellow" i], [data-darkreader-inline-bgcolor][style*="--darkreader-background-ffcf35"], [style*="background-color: rgb(255, 207, 53)"], [style*="background-color: #ffcf35" i], [style*="background-color: rgb(255, 255, 0)"], [style*="background-color: #ffff00" i], [style*="background-color: yellow" i], [style*="background: rgb(255, 207, 53)"], [style*="background: #ffcf35" i], [style*="background: rgb(255, 255, 0)"], [style*="background: #ffff00" i]) *,
                :is([style*="239, 69, 64"], [style*="ef4540" i], [style*="255, 0, 0"], [style*="red" i]) :is([style*="255, 207, 53"], [style*="ffcf35" i], [style*="255, 255, 0"], [style*="yellow" i]) *,
                :is([style*="255, 207, 53"], [style*="ffcf35" i], [style*="255, 255, 0"], [style*="yellow" i]) :is([style*="239, 69, 64"], [style*="ef4540" i], [style*="255, 0, 0"], [style*="red" i]) *,
                :is([style*="239, 69, 64"], [style*="ef4540" i], [style*="255, 0, 0"], [style*="red" i]):is([style*="255, 207, 53"], [style*="ffcf35" i], [style*="255, 255, 0"], [style*="yellow" i]) * { color: #141517 !important; text-decoration-color: #141517 !important; }
                u:has([data-darkreader-inline-bgcolor][style*="255, 207, 53"]),
                u:has([data-darkreader-inline-bgcolor][style*="ffcf35" i]),
                u:has([data-darkreader-inline-bgcolor][style*="255, 255, 0"]),
                u:has([style*="background-color: rgb(255, 207, 53)"]),
                u:has([style*="background-color: #ffcf35" i]) { text-decoration-color: #141517 !important; }
            `,
        ignoreImageAnalysis: ['#header-logo .logo img', '#loginlogo img', '#logoimage'],
        ignoreInlineStyle: [],
        disableStyleSheetsProxy: true,
        disableCustomElementRegistryProxy: true,
        disableProxy: true
    });
}

function waitForDarkReaderReady(isDark, wasInitialized) {
    if (!isDark || wasInitialized) return Promise.resolve();
    return new Promise((resolve) => {
        const start = performance.now();
        let lastRules = -1;
        let stableTicks = 0;
        const isElementLight = (el) => {
            if (!el) return true;
            const m = getComputedStyle(el).color.match(/\d+/g);
            return m ? (Number(m[0]) + Number(m[1]) + Number(m[2]) > 380) : true;
        };
        const check = () => {
            let totalRules = 0;
            document.querySelectorAll('style.darkreader--sync').forEach((syncEl) => {
                if (!syncEl.disabled && syncEl.sheet && syncEl.sheet.cssRules) {
                    totalRules += syncEl.sheet.cssRules.length;
                }
            });
            if (totalRules > 0 && totalRules === lastRules) stableTicks++;
            else stableTicks = 0;
            lastRules = totalRules;

            const headingEl = document.querySelector('h1, h2, h3, .sectionname');
            const activityEl = document.querySelector('.instancename, .activityname, .card-title');
            const colorsReady = isElementLight(headingEl) && isElementLight(activityEl);

            if ((totalRules > 150 && stableTicks >= 4 && colorsReady) || performance.now() - start > 1600) {
                setTimeout(resolve, 16);
            } else {
                setTimeout(check, 25);
            }
        };
        setTimeout(check, 25);
    });
}

function setAntiFlashTheme(isDark) {
    if (preloadFallbackTimer) {
        clearTimeout(preloadFallbackTimer);
        preloadFallbackTimer = null;
    }

    if (isDark) {
        if (document.documentElement) {
            document.documentElement.classList.add('sf-dark-mode-preload');
            document.documentElement.style.backgroundColor = '#181a1b';
            document.documentElement.style.colorScheme = 'dark';
        }
        const clearPreload = () => {
            if (document.documentElement) {
                document.documentElement.classList.remove('sf-dark-mode-preload');
            }
        };
        if (document.readyState === 'interactive' || document.readyState === 'complete') {
            clearPreload();
        } else {
            window.addEventListener('DOMContentLoaded', clearPreload, { once: true });
            preloadFallbackTimer = setTimeout(clearPreload, 1500);
        }
    } else {
        if (document.documentElement) {
            document.documentElement.classList.remove('sf-dark-mode-preload');
            if (document.documentElement.style.backgroundColor === 'rgb(24, 26, 27)') {
                document.documentElement.style.backgroundColor = '';
            }
            if (document.documentElement.style.colorScheme === 'dark') {
                document.documentElement.style.colorScheme = '';
            }
        }
    }
}

window.CONFIG = {
    hasSeenWelcome: GM_getValue('hasSeenWelcome', false),
    darkMode: GM_getValue('darkMode', false),
    enabled: GM_getValue('enabled', true),
    ghostMode: GM_getValue('ghostMode', true),
    hideSubmissions: GM_getValue('hideSubmissions', false),
    campus: GM_getValue('campus', 'malabe'),
    batchType: GM_getValue('batchType', 'weekday'),
    batchTypeShort: GM_getValue('batchTypeShort', 'wd'),
    groupId: GM_getValue('groupId', ''),
    customWhitelist: GM_getValue('customWhitelist', ''),
    customBlacklist: GM_getValue('customBlacklist', '')
};
window.REMOTE_RULES = null;
window.SF_TEMPORARILY_DISABLED = false;

if (window.CONFIG.darkMode) {
    setAntiFlashTheme(true);
    applyDarkReader(true);
}

function createUIElement(htmlString) {
    const doc = new DOMParser().parseFromString(htmlString.trim(), 'text/html');
    return doc.body.firstElementChild;
}

function runCleanGuarded() {
    if (typeof isCourseViewPage !== 'function' || !isCourseViewPage()) return;
    if (isCleaning) return;
    isCleaning = true;
    requestAnimationFrame(() => {
        isMutatingDOM = true;
        try {
            cleanCoursePage();
        } finally {
            isMutatingDOM = false;
            isCleaning = false;
        }
    });
}

function injectUI() {
    if (document.getElementById('sliit-filter-btn')) return;
    const onCoursePage = typeof isCourseViewPage === 'function' && isCourseViewPage();
    GM_addStyle(`
        #sliit-filter-btn { position: fixed; bottom: 60px; right: 0; transform: translateX(0); background-color: #f7b924; color: #212529; border: none; border-radius: 9999px 0 0 9999px; padding: 10px; font-size: 13px; font-weight: 600; cursor: pointer; box-shadow: -3px 3px 12px rgba(0,0,0,0.2); z-index: 10001; transition: transform 0.42s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.25s ease, opacity 0.25s ease; will-change: transform; display: flex; align-items: center; justify-content: center; width: 46px; height: 46px; outline: none; }
        #sliit-filter-btn:hover { background-color: #e5a919; }
        #sliit-filter-btn.open { transform: translateX(-360px); box-shadow: -4px 2px 10px rgba(0,0,0,0.15); }
        #sliit-filter-btn svg { width: 22px; height: 22px; margin: 0; padding: 0; display: block; }
        .sf-non-course-notice { display: none; margin-bottom: 14px; padding: 10px 12px; border-radius: 8px; font-size: 12px; line-height: 1.45; background: #eef4fa; color: #0f3b5f; border: 1px solid #cbd5e1; }
        .sf-non-course-notice.visible { display: block; }
        .sf-dark-theme .sf-non-course-notice { background: #26292e; color: #f7b924; border-color: #3f444c; }
        .sf-course-fieldset { border: none; margin: 0; padding: 0; min-width: 0; }
        .sf-course-fieldset:disabled { opacity: 0.48; pointer-events: none; user-select: none; }
        .sliit-btn:disabled { opacity: 0.48; cursor: not-allowed; pointer-events: none; }
        html.sf-vt-active *, html.sf-vt-active *::before, html.sf-vt-active *::after { transition: none !important; }
        html.sf-vt-active::view-transition, html.sf-vt-active::view-transition-group(root), html.sf-vt-active::view-transition-image-pair(root), html.sf-vt-active::view-transition-old(root), html.sf-vt-active::view-transition-new(root) { pointer-events: none; }
        html.sf-vt-active::view-transition-old(root), html.sf-vt-active::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
        html.sf-vt-active.sf-vt-dark::view-transition-old(root) { z-index: 1; clip-path: none !important; animation: none !important; }
        html.sf-vt-active.sf-vt-dark::view-transition-new(root) { z-index: 2147483647; will-change: clip-path; clip-path: circle(0px at var(--sf-vt-x, 90%) var(--sf-vt-y, 5%)); animation: sf-vt-ripple-expand 500ms cubic-bezier(0.4, 0, 0.2, 1) both; }
        html.sf-vt-active:not(.sf-vt-dark)::view-transition-new(root) { z-index: 1; clip-path: none !important; animation: none !important; }
        html.sf-vt-active:not(.sf-vt-dark)::view-transition-old(root) { z-index: 2147483647; will-change: clip-path; clip-path: circle(var(--sf-vt-r, 150vmax) at var(--sf-vt-x, 90%) var(--sf-vt-y, 5%)); animation: sf-vt-ripple-contract 500ms cubic-bezier(0.65, 0, 0.35, 1) both; }
        :root:is(.sf-mode-hide, .sf-mode-ghost) { interpolate-size: allow-keywords; }
        .course-content li.activity, .course-content li.section, .course-content li.tile, .course-content .no-overflow :is(p, ul, ol, li, div, h1, h2, h3, h4, h5, h6) { transition: opacity 0.34s cubic-bezier(0.4, 0, 0.2, 1), transform 0.34s cubic-bezier(0.4, 0, 0.2, 1), filter 0.34s cubic-bezier(0.4, 0, 0.2, 1); }
        .course-content .sf-filtered { transition: opacity 0.34s cubic-bezier(0.4, 0, 0.2, 1), transform 0.34s cubic-bezier(0.4, 0, 0.2, 1), filter 0.34s cubic-bezier(0.4, 0, 0.2, 1), height 0.36s cubic-bezier(0.4, 0, 0.2, 1), margin-top 0.36s cubic-bezier(0.4, 0, 0.2, 1), margin-bottom 0.36s cubic-bezier(0.4, 0, 0.2, 1), padding-top 0.36s cubic-bezier(0.4, 0, 0.2, 1), padding-bottom 0.36s cubic-bezier(0.4, 0, 0.2, 1), border-top-width 0.36s cubic-bezier(0.4, 0, 0.2, 1), border-bottom-width 0.36s cubic-bezier(0.4, 0, 0.2, 1); }
        .course-content .sf-filtered .sf-filtered { transition: opacity 0.34s cubic-bezier(0.4, 0, 0.2, 1), transform 0.34s cubic-bezier(0.4, 0, 0.2, 1), filter 0.34s cubic-bezier(0.4, 0, 0.2, 1); }
        html.sf-mode-ghost .sf-filtered { opacity: 0.25 !important; transform: scale(0.985) !important; filter: grayscale(100%) !important; }
        html.sf-mode-hide .sf-filtered { height: 0 !important; min-height: 0 !important; margin-top: 0 !important; margin-bottom: 0 !important; padding-top: 0 !important; padding-bottom: 0 !important; border-top-width: 0 !important; border-bottom-width: 0 !important; opacity: 0 !important; overflow: hidden !important; pointer-events: none !important; }
        @keyframes sf-vt-ripple-expand { 0% { clip-path: circle(0px at var(--sf-vt-x, 90%) var(--sf-vt-y, 5%)); } 100% { clip-path: circle(var(--sf-vt-r, 150vmax) at var(--sf-vt-x, 90%) var(--sf-vt-y, 5%)); } }
        @keyframes sf-vt-ripple-contract { 0% { clip-path: circle(var(--sf-vt-r, 150vmax) at var(--sf-vt-x, 90%) var(--sf-vt-y, 5%)); } 100% { clip-path: circle(0px at var(--sf-vt-x, 90%) var(--sf-vt-y, 5%)); } }
        .sf-modal-container { display: none; position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: #ffffff; padding: 24px; border-radius: 10px; border-top: 4px solid #0f3b5f; box-shadow: 0 10px 40px rgba(0,0,0,0.2); z-index: 10000; width: 340px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; max-height: 85vh; overflow-y: auto; box-sizing: border-box; }
        #sliit-filter-modal.sf-side-panel { position: fixed; top: 0; right: 0; bottom: 0; left: auto; transform: translateX(100%); background: #ffffff; padding: 20px 22px; border-radius: 16px 0 0 16px; border-top: none; border-left: 4px solid #0f3b5f; box-shadow: -5px 0 35px rgba(0, 0, 0, 0.25); z-index: 10000; width: 360px; max-width: calc(100vw - 50px); height: 100vh; height: 100dvh; max-height: 100dvh; overflow: hidden; box-sizing: border-box; display: flex; flex-direction: column; visibility: hidden; will-change: transform; transition: transform 0.42s cubic-bezier(0.4, 0, 0.2, 1), visibility 0.42s ease; }
        #sliit-filter-modal.sf-side-panel.open { transform: translateX(0); visibility: visible; }
        .sf-dark-theme#sliit-filter-modal.sf-side-panel { background: #1e1e1e !important; border-left-color: #f7b924 !important; border-top: none !important; box-shadow: -5px 0 35px rgba(0, 0, 0, 0.5) !important; }
        @media (max-width: 420px) {
            #sliit-filter-modal.sf-side-panel { width: 100vw; max-width: 100vw; border-radius: 0; border-left: none; }
            #sliit-filter-btn.open { transform: translateX(calc(-100vw + 46px)); }
        }
        .sf-panel-body { flex: 1 1 auto; overflow-y: auto; padding-right: 2px; min-height: 0; }
        .sf-panel-footer-group { flex-shrink: 0; padding-top: 14px; margin-top: 12px; border-top: 1px solid #dee2e6; }
        .sf-dark-theme .sf-panel-footer-group { border-top-color: #333; }
        .sf-modal-container h3 { margin-top: 0; margin-bottom: 14px; color: #0f3b5f; font-size: 18px; font-weight: 600; border-bottom: 1px solid #dee2e6; padding-bottom: 12px; display: flex; justify-content: space-between; align-items: center; flex-shrink: 0; }
        .sf-header-actions { display: flex; align-items: center; gap: 12px; margin-left: auto; }
        .sf-icon-btn { background: none; border: none; cursor: pointer; padding: 4px; border-radius: 6px; display: flex; align-items: center; justify-content: center; color: inherit; }
        .sf-toggle-container { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px dashed #dee2e6; }
        .sf-toggle-label { font-size: 13px; font-weight: 600; color: #212529; }
        .sf-toggle-sub { font-size: 11px; color: #6c757d; font-weight: normal; display: block; margin-top: 1px; }
        .sf-switch { position: relative; display: inline-block; width: 40px; height: 22px; flex-shrink: 0; }
        .sf-switch input { opacity: 0; width: 0; height: 0; }
        .sf-slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #ced4da; transition: 0.25s; border-radius: 22px; }
        .sf-slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 3px; bottom: 3px; background-color: white; transition: 0.25s; border-radius: 50%; }
        .sf-switch input:checked + .sf-slider { background-color: #0f3b5f; }
        .sf-switch input:checked + .sf-slider:before { transform: translateX(18px); }
        .sf-input-label { display: block; margin-top: 12px; font-size: 12px; font-weight: 600; color: #495057; }
        .sf-field-hint { display: none; margin-top: 6px; padding: 7px 10px; border-radius: 6px; font-size: 11px; line-height: 1.4; background: #eef4fa; color: #0f3b5f; border: 1px solid #cbd5e1; }
        .sf-field-hint.visible { display: block; }
        .sf-dark-theme .sf-field-hint { background: #26292e; color: #f7b924; border-color: #3f444c; }
        .sf-modal-container select, .sf-modal-container input[type="text"] { width: 100%; padding: 9px 12px; margin-top: 5px; border: 1px solid #ced4da; border-radius: 6px; box-sizing: border-box; font-size: 13.5px; color: #495057; background-color: #f8f9fa; }
        .sf-modal-container select:focus, .sf-modal-container input[type="text"]:focus { outline: none; border-color: #f7b924; background-color: #fff; }
        .sliit-modal-actions { display: flex; justify-content: space-between; align-items: center; width: 100%; gap: 8px; }
        .sliit-modal-actions-right { display: flex; gap: 8px; }
        .sliit-btn { padding: 8px 14px; border: none; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; transition: all 0.2s ease; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 8px; white-space: nowrap; }
        .sliit-btn-save { background: #0f3b5f; color: white; }
        .sliit-btn-save:hover { background: #0a2942; }
        .sliit-btn-cancel { background: #e9ecef; color: #495057; }
        .sliit-btn-cancel:hover { background: #dde0e3; }
        .sliit-btn-github { background: #24292e; color: white; }
        .sliit-btn-github:hover { background: #1b1f23; }
        .sliit-btn-reset { min-width: 92px; background: transparent; color: #64748b; border: 1px solid #cbd5e1; padding: 0 14px; transition: background-color 0.25s cubic-bezier(0.4, 0, 0.2, 1), color 0.25s ease, border-color 0.25s ease, transform 0.15s ease; }
        .sliit-btn-reset:hover, .sliit-btn-reset.confirming { background: #dc3545; color: white; border-color: #dc3545; }
        .sf-dark-theme .sliit-btn-reset { color: #94a3b8; border-color: #3a3f45; }
        .sf-dark-theme .sliit-btn-reset:hover, .sf-dark-theme .sliit-btn-reset.confirming { background: #dc3545; color: white; border-color: #dc3545; }
        .sf-panel-footer-group .sliit-btn-save { flex: 1; }
        #sliit-welcome-modal .sliit-modal-actions { display: flex; gap: 12px; justify-content: center; margin-top: 20px; }
        #sliit-welcome-modal .sliit-btn { flex: 1; padding: 10px 16px; }
        .sf-footer { margin-top: 14px; padding-top: 12px; border-top: 1px solid #e5e7eb; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 11.5px; color: #6c757d; }
        .sf-footer-sep { opacity: 0.45; user-select: none; }
        .sf-footer a, .sf-footer a.sf-footer-link { color: #0f3b5f; text-decoration: none; font-weight: 600; transition: opacity 0.2s ease; }
        .sf-footer a:hover, .sf-footer a.sf-footer-link:hover { text-decoration: underline; opacity: 0.85; }
        .sf-footer-brand { margin-top: 6px; text-align: center; font-size: 11px; color: #94a3b8; letter-spacing: 0.01em; }
        .sf-footer-brand a { color: #64748b; text-decoration: none; font-weight: 600; }
        .sf-footer-brand a:hover { color: #0f3b5f; text-decoration: underline; }
        .sf-dark-theme .sf-footer-brand { color: #6b7280; }
        .sf-dark-theme .sf-footer-brand a { color: #9aa0a6; }
        .sf-dark-theme .sf-footer-brand a:hover { color: #f7b924; }
        #sliit-filter-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.22); z-index: 9998; opacity: 0; pointer-events: none; transition: opacity 0.35s ease; }
        #sliit-filter-overlay.open { opacity: 1; pointer-events: auto; }
        #sliit-filter-overlay.sf-welcome-backdrop { background: rgba(0, 0, 0, 0.5); backdrop-filter: blur(3px); }
        .sf-welcome-header { text-align: center; margin-bottom: 15px; }
        .sf-welcome-header svg { stroke: #0f3b5f; width: 42px; height: 42px; margin-bottom: 10px; }
        .sf-welcome-header h3 { display: block; border: none; font-size: 18px; margin: 0; padding: 0; justify-content: center; color: #212529; }
        .sf-welcome-text { font-size: 13px; color: #495057; line-height: 1.5; margin-bottom: 15px; text-align: center; }
        .sf-welcome-credit { background: #f8f9fa; border: 1px solid #dee2e6; border-radius: 6px; padding: 12px; font-size: 12px; color: #495057; margin-bottom: 20px; text-align: left; line-height: 1.6; }
        .sf-advanced-details { margin-top: 14px; border: 1px solid #dee2e6; border-radius: 6px; padding: 10px; background: #f8f9fa; cursor: pointer; }
        .sf-advanced-details summary { font-size: 12px; font-weight: 600; color: #0f3b5f; outline: none; }
        .sf-advanced-details div { cursor: default; }
        .sf-dark-theme { background: #1e1e1e; border-top-color: #f7b924; box-shadow: 0 10px 40px rgba(0,0,0,0.5); }
        .sf-dark-theme h3, .sf-dark-theme .sf-welcome-header h3 { color: #f8f9fa; border-bottom-color: #333; }
        .sf-dark-theme .sf-toggle-label { color: #e9ecef; }
        .sf-dark-theme .sf-toggle-sub { color: #adb5bd; }
        .sf-dark-theme .sf-toggle-container { border-bottom-color: #333; }
        .sf-dark-theme .sf-input-label { color: #ced4da; }
        .sf-dark-theme select, .sf-dark-theme input[type="text"] { background-color: #2b2b2b; color: #f8f9fa; border-color: #444; }
        .sf-dark-theme .sf-slider { background-color: #495057; }
        .sf-dark-theme .sf-slider:before { background-color: #ced4da; }
        .sf-dark-theme .sf-switch input:checked + .sf-slider { background-color: #f7b924; }
        .sf-dark-theme .sf-switch input:checked + .sf-slider:before { background-color: #fff; }
        .sf-dark-theme .sliit-btn-cancel { background: #333; color: #ced4da; }
        .sf-dark-theme .sliit-btn-save { background: #f7b924; color: #212529; }
        .sf-dark-theme .sf-footer { color: #adb5bd; }
        .sf-dark-theme .sf-footer a { color: #f7b924; }
        .sf-dark-theme .sf-advanced-details { background: #2b2b2b; border-color: #444; }
        .sf-dark-theme .sf-advanced-details summary { color: #f7b924; }
        .sf-dark-theme .sf-welcome-text { color: #ced4da; }
        .sf-dark-theme .sf-welcome-credit { background: #2b2b2b; border-color: #444; color: #ced4da; }
        .sf-dark-theme .sf-welcome-header svg { stroke: #f7b924; }
        html[data-darkreader-scheme="dark"] #header-logo .logo img { filter: invert(1) !important; mix-blend-mode: screen !important; }
        html.sf-dark-mode-preload, html.sf-dark-mode-preload body, html[data-darkreader-scheme="dark"], html[data-darkreader-scheme="dark"] body { background-color: #181a1b !important; color-scheme: dark !important; }
    `);

    const overlay = createUIElement(`<div id="sliit-filter-overlay"></div>`);
    const btn = createUIElement(`
        <button id="sliit-filter-btn" type="button" title="Filter Configuration" aria-label="Open Filter Configuration">
            <span id="sf-btn-icon" style="display:flex;align-items:center;justify-content:center;">
                <svg id="sf-icon-gear" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                <svg id="sf-icon-close" style="display:none;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </span>
        </button>
    `);

    const settingsModal = createUIElement(`
        <div class="sf-modal-container sf-side-panel" id="sliit-filter-modal" role="dialog" aria-modal="true" aria-label="Filter Configuration">
            <h3>
                <span>Filter Configuration</span>
                <div class="sf-header-actions">
                    <button type="button" id="sf-theme-toggle" class="sf-icon-btn" title="Toggle Dark/Light Theme" aria-label="Toggle Dark/Light Theme">
                        <svg id="sf-theme-sun" style="display:none;" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
                        <svg id="sf-theme-moon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
                    </button>
                    <button type="button" id="sf-close-panel" class="sf-icon-btn" title="Close Panel" aria-label="Close Panel">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>
            </h3>
            <div class="sf-panel-body">
                <div id="sf-non-course-notice" class="sf-non-course-notice${onCoursePage ? '' : ' visible'}">
                    Course filters are only active inside module pages. You can still toggle Dark Mode above.
                </div>
                <fieldset id="sf-course-controls" class="sf-course-fieldset"${onCoursePage ? '' : ' disabled'}>
                <div class="sf-toggle-container">
                    <span class="sf-toggle-label">Module Filter <span class="sf-toggle-sub">Enable or disable filtering logic</span></span>
                    <label class="sf-switch"><input type="checkbox" id="sf-enabled" ${window.CONFIG.enabled ? 'checked' : ''}><span class="sf-slider"></span></label>
                </div>
                <div class="sf-toggle-container">
                    <span class="sf-toggle-label">Ghost Mode <span class="sf-toggle-sub">Fade filtered items instead of hiding</span></span>
                    <label class="sf-switch"><input type="checkbox" id="sf-ghost" ${window.CONFIG.ghostMode ? 'checked' : ''}><span class="sf-slider"></span></label>
                </div>
                <div class="sf-toggle-container">
                    <span class="sf-toggle-label">Hide Submissions <span class="sf-toggle-sub">Temporarily hide assignment dropboxes</span></span>
                    <label class="sf-switch"><input type="checkbox" id="sf-hide-submissions" ${window.CONFIG.hideSubmissions ? 'checked' : ''}><span class="sf-slider"></span></label>
                </div>

                <label class="sf-input-label" for="sf-campus">Target Campus / Programme</label>
                <select id="sf-campus">
                    <optgroup label="Main &amp; Dual-Schedule Campuses (WD &amp; WE)">
                        <option value="malabe">Malabe</option>
                        <option value="metro">Metro (Colombo)</option>
                        <option value="jaffna">Jaffna / Northern Uni</option>
                    </optgroup>
                    <optgroup label="Regional Centers (Weekday Only)">
                        <option value="kandy">Kandy Uni</option>
                        <option value="kurunegala">Kurunegala Center</option>
                        <option value="matara">Matara Center</option>
                    </optgroup>
                    <optgroup label="Foreign University Collaborations">
                        <option value="deakin">Deakin University</option>
                        <option value="curtin">Curtin University</option>
                        <option value="ljmu">Liverpool John Moores (LJMU)</option>
                        <option value="bedfordshire">Bedfordshire / SLIIT City Uni</option>
                        <option value="global_pathways">Global Pathways / Queensland</option>
                    </optgroup>
                </select>

                <div id="sf-batch-group">
                    <label class="sf-input-label" for="sf-type">Batch Classification</label>
                    <select id="sf-type">
                        <option value="weekday">Weekday (WD)</option>
                        <option value="weekend">Weekend (WE)</option>
                    </select>
                </div>
                <div id="sf-schedule-hint" class="sf-field-hint"></div>

                <details class="sf-advanced-details">
                    <summary>Advanced Settings</summary>
                    <div style="margin-top: 10px;">
                        <label class="sf-input-label" for="sf-group">Batch / Group ID (Optional)</label>
                        <input type="text" id="sf-group" placeholder="e.g., 1, Batch 2 Group 3, or 01.02">

                        <label class="sf-input-label" for="sf-whitelist">Custom Whitelist (Comma separated)</label>
                        <input type="text" id="sf-whitelist" placeholder="e.g., Assignment, Revision">

                        <label class="sf-input-label" for="sf-blacklist">Custom Blacklist (Comma separated)</label>
                        <input type="text" id="sf-blacklist" placeholder="e.g., Old Syllabus, Makeup">
                    </div>
                </details>
                </fieldset>
            </div>

            <div class="sf-panel-footer-group">
                <div class="sliit-modal-actions">
                    <button type="button" class="sliit-btn sliit-btn-reset" id="sf-reset"${onCoursePage ? '' : ' disabled'}>Reset</button>
                    <button type="button" class="sliit-btn sliit-btn-save" id="sf-save"${onCoursePage ? '' : ' disabled'}>Apply Setup</button>
                </div>
                <div class="sf-footer">
                    <a class="sf-footer-link" href="https://sliit-courseweb-cleaner.dulith.me/" target="_blank" rel="noopener noreferrer">Documentation</a>
                    <span class="sf-footer-sep" aria-hidden="true">&middot;</span>
                    <a class="sf-footer-link" href="https://github.com/dulithdivisekara/sliit-courseweb-cleaner/issues" target="_blank" rel="noopener noreferrer">Report Bug</a>
                    <span class="sf-footer-sep" aria-hidden="true">&middot;</span>
                    <a class="sf-footer-link" href="https://t.me/dulithdivisekara" target="_blank" rel="noopener noreferrer">Contact Dev</a>
                </div>
                <div class="sf-footer-brand">
                    v7.5.1 &middot; Crafted by <a href="https://dulith.me" target="_blank" rel="noopener noreferrer">Dulith Divisekara</a>
                </div>
            </div>
        </div>
    `);

    const welcomeModal = createUIElement(`
        <div class="sf-modal-container" id="sliit-welcome-modal" role="dialog" aria-modal="true" aria-label="Extension Initialized">
            <div class="sf-welcome-header">
                <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
                <h3>Extension Initialized</h3>
            </div>
            <p class="sf-welcome-text">The SLIIT Courseweb Cleaner is ready. Pick your campus or partner programme once to declutter your Moodle courses automatically.</p>
            <div class="sf-welcome-credit">
                <strong>Release Information</strong><br>
                Version: 7.5.1<br>
                Maintainer: Dulith Divisekara<br>
                License: Open Source (MIT)
            </div>
            <div class="sliit-modal-actions">
                <a href="https://github.com/dulithdivisekara/sliit-courseweb-cleaner" target="_blank" rel="noopener noreferrer" class="sliit-btn sliit-btn-github">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg> View Repository
                </a>
                <button type="button" class="sliit-btn sliit-btn-save" id="sf-welcome-start">Configure Setup</button>
            </div>
        </div>
    `);

    document.body.appendChild(overlay);
    document.body.appendChild(btn);
    document.body.appendChild(settingsModal);
    document.body.appendChild(welcomeModal);

    const gearIcon = document.getElementById('sf-icon-gear');
    const closeIcon = document.getElementById('sf-icon-close');
    const sunIcon = document.getElementById('sf-theme-sun');
    const moonIcon = document.getElementById('sf-theme-moon');
    const campusSelect = document.getElementById('sf-campus');
    const typeSelect = document.getElementById('sf-type');
    const batchGroupEl = document.getElementById('sf-batch-group');
    const scheduleHintEl = document.getElementById('sf-schedule-hint');

    const updateBatchClassificationUI = (campusVal) => {
        const campusKey = (campusVal || 'malabe').toLowerCase();
        const isWeekdayOnly = window.WEEKDAY_ONLY_REGIONAL_CENTERS && window.WEEKDAY_ONLY_REGIONAL_CENTERS.has(campusKey);
        const isForeign = window.FOREIGN_UNI_PROGRAMMES && window.FOREIGN_UNI_PROGRAMMES.has(campusKey);
        const weekendOpt = typeSelect ? typeSelect.querySelector('option[value="weekend"]') : null;

        if (isForeign) {
            if (batchGroupEl) batchGroupEl.style.display = 'none';
            if (scheduleHintEl) {
                scheduleHintEl.textContent = 'Foreign partner programme: local Weekday/Weekend split does not apply.';
                scheduleHintEl.classList.add('visible');
            }
        } else if (isWeekdayOnly) {
            if (batchGroupEl) batchGroupEl.style.display = '';
            if (typeSelect) typeSelect.value = 'weekday';
            if (weekendOpt) weekendOpt.disabled = true;
            if (scheduleHintEl) {
                scheduleHintEl.textContent = 'This regional center runs Weekday cohorts only.';
                scheduleHintEl.classList.add('visible');
            }
        } else {
            if (batchGroupEl) batchGroupEl.style.display = '';
            if (weekendOpt) weekendOpt.disabled = false;
            if (scheduleHintEl) {
                scheduleHintEl.textContent = '';
                scheduleHintEl.classList.remove('visible');
            }
        }
    };

    const updateThemeUI = (isDark) => {
        applyDarkReader(isDark);
        if (isDark) {
            settingsModal.classList.add('sf-dark-theme');
            welcomeModal.classList.add('sf-dark-theme');
            if (sunIcon) sunIcon.style.display = 'block';
            if (moonIcon) moonIcon.style.display = 'none';
        } else {
            settingsModal.classList.remove('sf-dark-theme');
            welcomeModal.classList.remove('sf-dark-theme');
            if (sunIcon) sunIcon.style.display = 'none';
            if (moonIcon) moonIcon.style.display = 'block';
        }
    };
    updateThemeUI(window.CONFIG.darkMode);

    const themeBtn = document.getElementById('sf-theme-toggle');
    let activeUserscriptTransition = null;
    let isUsThemeRunning = false;
    let queuedUsThemeState = null;
    themeBtn.onclick = async () => {
        const nextState = !window.CONFIG.darkMode;
        window.CONFIG.darkMode = nextState;
        GM_setValue('darkMode', nextState);

        if (isUsThemeRunning) {
            queuedUsThemeState = nextState;
            if (activeUserscriptTransition) {
                try { activeUserscriptTransition.skipTransition(); } catch (_e) {}
                activeUserscriptTransition = null;
            }
            return;
        }

        isUsThemeRunning = true;
        let targetState = nextState;
        const root = document.documentElement;
        const apply = (state) => {
            window.CONFIG.darkMode = state;
            setAntiFlashTheme(state);
            updateThemeUI(state);
        };

        try {
            while (targetState !== null) {
                queuedUsThemeState = null;
                const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                if (!document.startViewTransition || reduceMotion) {
                    root.classList.toggle('sf-vt-dark', targetState);
                    apply(targetState);
                    targetState = queuedUsThemeState;
                    continue;
                }
                const rect = themeBtn.getBoundingClientRect();
                const x = Math.round((rect.left + rect.width / 2) * 100) / 100;
                const y = Math.round((rect.top + rect.height / 2) * 100) / 100;
                const r = Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)));
                root.style.setProperty('--sf-vt-x', `${x}px`);
                root.style.setProperty('--sf-vt-y', `${y}px`);
                root.style.setProperty('--sf-vt-r', `${r}px`);
                root.classList.add('sf-vt-active');
                try {
                    const wasInitialized = darkReaderInitialized;
                    const transition = document.startViewTransition(async () => {
                        root.classList.toggle('sf-vt-dark', targetState);
                        apply(targetState);
                        await waitForDarkReaderReady(targetState, wasInitialized);
                    });
                    activeUserscriptTransition = transition;
                    await Promise.race([
                        transition.finished,
                        new Promise((resolve) => setTimeout(resolve, 2200))
                    ]);
                } catch (_e) {
                    apply(targetState);
                } finally {
                    root.classList.remove('sf-vt-active');
                    activeUserscriptTransition = null;
                }
                targetState = queuedUsThemeState;
            }
        } finally {
            isUsThemeRunning = false;
            queuedUsThemeState = null;
        }
    };

    campusSelect.value = window.CONFIG.campus;
    typeSelect.value = window.CONFIG.batchType;
    document.getElementById('sf-group').value = window.CONFIG.groupId;
    document.getElementById('sf-whitelist').value = window.CONFIG.customWhitelist || '';
    document.getElementById('sf-blacklist').value = window.CONFIG.customBlacklist || '';
    updateBatchClassificationUI(window.CONFIG.campus);

    const isPanelOpen = () => settingsModal.classList.contains('open');

    const openSidePanel = () => {
        settingsModal.classList.add('open');
        overlay.classList.add('open');
        btn.classList.add('open');
        btn.title = 'Close Configuration';
        if (gearIcon) gearIcon.style.display = 'none';
        if (closeIcon) closeIcon.style.display = 'block';
    };

    const closeSidePanel = () => {
        settingsModal.classList.remove('open');
        overlay.classList.remove('open');
        overlay.classList.remove('sf-welcome-backdrop');
        welcomeModal.style.display = 'none';
        btn.classList.remove('open');
        btn.title = 'Filter Configuration';
        if (gearIcon) gearIcon.style.display = 'block';
        if (closeIcon) closeIcon.style.display = 'none';
        if (!window.CONFIG.hasSeenWelcome) {
            window.CONFIG.hasSeenWelcome = true;
            GM_setValue('hasSeenWelcome', true);
            runCleanGuarded();
        }
    };

    btn.onclick = () => (isPanelOpen() ? closeSidePanel() : openSidePanel());
    const closeBtn = document.getElementById('sf-close-panel');
    if (closeBtn) closeBtn.onclick = closeSidePanel;
    const cancelBtn = document.getElementById('sf-cancel');
    if (cancelBtn) cancelBtn.onclick = closeSidePanel;
    overlay.onclick = closeSidePanel;

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && (isPanelOpen() || welcomeModal.style.display === 'block')) {
            closeSidePanel();
        }
    });

    if (!window.location.pathname.includes('/login/') && !window.CONFIG.hasSeenWelcome) {
        welcomeModal.style.display = 'block';
        overlay.classList.add('sf-welcome-backdrop');
        overlay.classList.add('open');
        document.getElementById('sf-welcome-start').onclick = () => {
            overlay.classList.remove('sf-welcome-backdrop');
            welcomeModal.style.display = 'none';
            openSidePanel();
        };
    }

    const persistAndApplyLive = (closeAfter = false) => {
        const campusVal = campusSelect.value;
        updateBatchClassificationUI(campusVal);
        const newType = typeSelect.value;
        const newSettings = {
            hasSeenWelcome: true,
            enabled: document.getElementById('sf-enabled').checked,
            darkMode: window.CONFIG.darkMode,
            ghostMode: document.getElementById('sf-ghost').checked,
            hideSubmissions: document.getElementById('sf-hide-submissions').checked,
            campus: campusVal,
            batchType: newType,
            batchTypeShort: newType === 'weekend' ? 'we' : 'wd',
            groupId: document.getElementById('sf-group').value.trim(),
            customWhitelist: document.getElementById('sf-whitelist').value.trim(),
            customBlacklist: document.getElementById('sf-blacklist').value.trim()
        };
        window.CONFIG = { ...window.CONFIG, ...newSettings };
        Object.entries(newSettings).forEach(([k, v]) => GM_setValue(k, v));
        runCleanGuarded();
        if (closeAfter) {
            const saveBtn = document.getElementById('sf-save');
            if (saveBtn) {
                const orig = saveBtn.textContent;
                saveBtn.textContent = 'Applied!';
                setTimeout(() => {
                    saveBtn.textContent = orig;
                    closeSidePanel();
                }, 300);
            } else {
                closeSidePanel();
            }
        }
    };

    ['sf-enabled', 'sf-ghost', 'sf-hide-submissions', 'sf-campus', 'sf-type'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', () => persistAndApplyLive(false));
    });

    const resetBtn = document.getElementById('sf-reset');
    let resetConfirmTimer = null;
    if (resetBtn) {
        resetBtn.onclick = () => {
            if (!resetBtn.classList.contains('confirming')) {
                resetBtn.classList.add('confirming');
                resetBtn.textContent = 'Confirm?';
                resetConfirmTimer = setTimeout(() => {
                    resetBtn.classList.remove('confirming');
                    resetBtn.textContent = 'Reset';
                }, 3000);
                return;
            }
            if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
            setAntiFlashTheme(false);
            applyDarkReader(false);
            ['hasSeenWelcome', 'darkMode', 'enabled', 'ghostMode', 'hideSubmissions', 'campus', 'batchType', 'batchTypeShort', 'groupId', 'customWhitelist', 'customBlacklist'].forEach(k => GM_deleteValue(k));
            location.reload();
        };
    }

    document.getElementById('sf-save').onclick = () => persistAndApplyLive(true);
}

let userscriptObserver = null;
let userscriptDebounceTimer = null;

function stopUserscriptObserver() {
    if (userscriptDebounceTimer) {
        clearTimeout(userscriptDebounceTimer);
        userscriptDebounceTimer = null;
    }
    if (userscriptObserver) {
        userscriptObserver.disconnect();
        userscriptObserver = null;
    }
}

window.addEventListener('pagehide', stopUserscriptObserver);

function init() {
    injectUI();
    if (typeof isCourseViewPage === 'function' && isCourseViewPage()) {
        runCleanGuarded();

        const target = document.querySelector('.course-content') || document.querySelector('#region-main');
        if (!target) return;

        userscriptObserver = new MutationObserver((mutations) => {
            if (isMutatingDOM) return;
            let shouldRun = false;
            for (const m of mutations) {
                if (m.target && m.target.closest && m.target.closest('#sliit-filter-modal, #sliit-welcome-modal, #sliit-filter-btn, #sliit-filter-overlay')) {
                    continue;
                }
                if (m.addedNodes.length > 0) {
                    shouldRun = true;
                    break;
                }
            }
            if (shouldRun) {
                if (userscriptDebounceTimer) clearTimeout(userscriptDebounceTimer);
                userscriptDebounceTimer = setTimeout(() => runCleanGuarded(), 80);
            }
        });

        userscriptObserver.observe(target, { childList: true, subtree: true });
    }
}

if (document.readyState === 'complete' || document.readyState === 'interactive') {
    init();
} else {
    window.addEventListener('DOMContentLoaded', init, { once: true });
}
// --- SHARED CORE LOGIC ---
const CAMPUS_ALIASES = {
    malabe: ['malabe', 'mlb'],
    metro: ['metro', 'colombo'],
    kandy: ['kandy', 'kandy uni', 'kandy center', 'kandy centre'],
    kurunegala: ['kurunegala', 'kurunegale', 'kurunagala', 'kurunegala center', 'kurunegala centre'],
    matara: ['matara', 'mathara', 'matara center', 'matara centre'],
    jaffna: ['jaffna', 'northern', 'nothern', 'northern uni', 'nothern uni', 'nu group', 'nu dataset', 'jaffna center', 'jaffna centre'],
    deakin: ['deakin'],
    curtin: ['curtin'],
    ljmu: ['ljmu', 'liverpool', 'liverpool john moores'],
    bedfordshire: ['bedfordshire', 'uob', 'sliit city uni', 'city uni'],
    global_pathways: ['global pathways', 'global pathways unit', 'queensland']
};

// Campuses that run both Weekday (WD) and Weekend (WE) cohorts
const DUAL_SCHEDULE_CAMPUSES = new Set(['malabe', 'metro', 'jaffna']);

// Regional centers where separate Weekend vs Weekday batches generally do not exist (Weekday / single cohorts only)
const WEEKDAY_ONLY_REGIONAL_CENTERS = new Set(['kandy', 'matara', 'kurunegala']);

// Foreign university collaborative degree tracks (do not use SLIIT's local WD/WE batch system)
const FOREIGN_UNI_PROGRAMMES = new Set(['deakin', 'curtin', 'ljmu', 'bedfordshire', 'global_pathways']);

const DEFAULT_IGNORE_KEYWORDS = ['notice', 'rescheduled', 'announcement', 'general'];
const KEYWORD_REGEX_CACHE = new Map();
const CLEAN_TEXT_CACHE = new WeakMap();

function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsKeyword(lower, kw) {
    if (!lower || !kw) return false;
    const key = kw.toLowerCase();
    let regex = KEYWORD_REGEX_CACHE.get(key);
    if (!regex) {
        regex = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(key)}(?:$|[^a-z0-9])`, 'i');
        KEYWORD_REGEX_CACHE.set(key, regex);
    }
    return regex.test(lower);
}

function getMergedIgnoreKeywords() {
    const remoteRules = window.REMOTE_RULES || {};
    const remoteKeywords = remoteRules.ignoreKeywords || [];
    return Array.from(new Set([...DEFAULT_IGNORE_KEYWORDS, ...remoteKeywords]));
}

/**
 * Returns an array of canonical campus keys (e.g. ['malabe', 'kandy']) mentioned in `lower`.
 */
function getMentionedCampuses(lower) {
    if (!lower) return [];
    const mentioned = new Set();

    for (const [canonical, aliases] of Object.entries(CAMPUS_ALIASES)) {
        if (aliases.some(alias => containsKeyword(lower, alias))) {
            mentioned.add(canonical);
        }
    }

    // Also check any dynamic remote campuses not already in CAMPUS_ALIASES
    const remoteRules = window.REMOTE_RULES || {};
    const remoteCampuses = remoteRules.campuses || [];
    for (const rc of remoteCampuses) {
        const rcLower = rc.toLowerCase().trim();
        let matchedKnown = false;
        for (const [canonical, aliases] of Object.entries(CAMPUS_ALIASES)) {
            if (canonical === rcLower || aliases.includes(rcLower)) {
                matchedKnown = true;
                break;
            }
        }
        if (!matchedKnown && containsKeyword(lower, rcLower)) {
            mentioned.add(rcLower);
        }
    }

    return Array.from(mentioned);
}

/**
 * Extracts campuses explicitly excluded via phrases such as:
 * - "All centres excluding Kandy Uni"
 * - "All campuses except Malabe"
 * - "Other than Matara Center"
 */
function getExcludedCampuses(lower) {
    if (!lower) return [];
    const excluded = new Set();
    const exclusionClauseRegex = /\b(?:excluding|except(?:\s+for)?|other\s+than)\s+([a-z0-9\s,&/.-]{2,60})/gi;
    let match;
    while ((match = exclusionClauseRegex.exec(lower)) !== null) {
        const segment = match[1].split(/\b(?:version|v\d|only|for|and\s+will|date|time|on)\b|[|;\n\r()]/i)[0];
        if (!segment) continue;
        for (const campus of getMentionedCampuses(segment)) {
            excluded.add(campus);
        }
    }
    return Array.from(excluded);
}

/**
 * Extracts all numbered batches mentioned in `lower`, e.g.:
 * - "Batch 1 and 2" -> [1, 2]
 * - "Batch 1 to 3" -> [1, 2, 3]
 * - "Batch 2, 3, WE" -> [2, 3]
 * - "Batches (Batch 02 + Weekend Batch)" -> [2]
 * - "1st Batch / 2nd Batch" -> [1, 2]
 * - "Y2S1.B1" -> [1]
 */
function extractBatchNumbers(lower) {
    if (!lower) return [];
    const nums = new Set();

    // Strip Microsoft Teams Meeting IDs, URLs, and 8-digit dates (e.g. "22052026") so they never pollute batch number chains
    const cleanedLower = lower
        .replace(/https?:\/\/\S+/gi, ' ')
        .replace(/\bmeeting\s+id\s*[:\-]?\s*[\d\s]{5,25}/gi, ' ')
        .replace(/\b\d{8}\b/g, ' ');

    const batchChainRegex = /\b(?:batch(?:es)?|bacth)\s*(?:[:\-]?\s*)?(\d{1,2}\b(?!\s*(?:st|nd|rd|th)\b)(?:\s*(?:,|&|and|\+|\/|or|to|\-)\s*(?:(?:batch|bacth)\s*)?\d{1,2}\b(?!\s*(?:st|nd|rd|th)\b))*)/gi;
    let match;
    while ((match = batchChainRegex.exec(cleanedLower)) !== null) {
        const segment = match[1];
        const rangeMatch = segment.match(/^(\d{1,2})\s*(?:to|\-)\s*(\d{1,2})$/i);
        if (rangeMatch) {
            const start = parseInt(rangeMatch[1], 10);
            const end = parseInt(rangeMatch[2], 10);
            if (!isNaN(start) && !isNaN(end) && start <= end && end - start <= 10) {
                for (let i = start; i <= end; i++) {
                    if (i > 0 && i <= 20) nums.add(i);
                }
                continue;
            }
        }
        const digits = segment.match(/\d{1,2}/g);
        if (digits) {
            digits.forEach(d => {
                const n = parseInt(d, 10);
                if (!isNaN(n) && n > 0 && n <= 20) nums.add(n);
            });
        }
    }

    const ordinalBatchRegex = /\b(\d{1,2})(?:st|nd|rd|th)\s+(?:batch|bacth)\b/gi;
    while ((match = ordinalBatchRegex.exec(cleanedLower)) !== null) {
        const n = parseInt(match[1], 10);
        if (!isNaN(n) && n > 0 && n <= 20) nums.add(n);
    }

    const codeBatchRegex = /\by[1-4]\.?s[1-2]\.b(\d{1,2})\b/gi;
    while ((match = codeBatchRegex.exec(cleanedLower)) !== null) {
        const n = parseInt(match[1], 10);
        if (!isNaN(n) && n > 0 && n <= 20) nums.add(n);
    }

    return Array.from(nums);
}

/**
 * Extracts Business Faculty lab/tutorial sub-groups such as:
 * - "Batch 02 Group 04" -> [{ batchNum: 2, groupNum: 4 }]
 * - "Batch 2, Group 3" -> [{ batchNum: 2, groupNum: 3 }]
 * - "Batch 1 – Group 1 and Batch 1 – Group 2" -> [{ batchNum: 1, groupNum: 1 }, { batchNum: 1, groupNum: 2 }]
 */
function extractBatchSubGroups(lower) {
    if (!lower) return [];
    const pairs = [];
    const regex = /\b(?:batch|bacth)\s*(\d{1,2})\s*(?:[,\u2013\u2014\-:]?\s*)?(?:group|grp)\s*(\d{1,2})\b/gi;
    let match;
    while ((match = regex.exec(lower)) !== null) {
        const b = parseInt(match[1], 10);
        const g = parseInt(match[2], 10);
        if (!isNaN(b) && !isNaN(g) && b > 0 && b <= 20 && g > 0 && g <= 30) {
            pairs.push({ batchNum: b, groupNum: g });
        }
    }
    return pairs;
}

/**
 * Helper to normalize group code segments so "01.02", "0102", and "1.2" all produce the same canonical key "1.2".
 */
function normalizeGroupSegments(str) {
    if (!str) return '';
    if (str.includes('.')) {
        return str
            .split('.')
            .filter(Boolean)
            .map(s => String(parseInt(s, 10)))
            .join('.');
    }
    if (/^\d{4}$/.test(str)) {
        const p1 = parseInt(str.slice(0, 2), 10);
        const p2 = parseInt(str.slice(2, 4), 10);
        return `${p1}.${p2}`;
    }
    return String(parseInt(str, 10));
}

function createGroupEntry(batchShort, rawGroup) {
    const cleanRaw = String(rawGroup).trim();
    const isFourDigitConcat = /^\d{4}$/.test(cleanRaw);
    const leadSegment = cleanRaw.includes('.')
        ? cleanRaw.split('.')[0]
        : (isFourDigitConcat ? cleanRaw.slice(0, 2) : cleanRaw);

    return {
        batchShort: batchShort.toLowerCase(),
        groupRaw: cleanRaw,
        groupNorm: cleanRaw.replace(/\./g, '').replace(/^0+/, '') || '0',
        groupCanonical: normalizeGroupSegments(cleanRaw),
        groupLeadNorm: (leadSegment || '').replace(/^0+/, '') || '0'
    };
}

/**
 * Extracts academic group codes across all years (Y1-Y4), semesters (S1-S2), and faculties/specializations:
 * Supports dot, space, or underscore separators, optional faculty segments, 4-digit concatenated subgroups (1101 -> 11.01),
 * group ranges ("Y1.S2.WD.IT.01-09", "Y1.S2.WD.IT.01 to Y1.S2.WD.IT.07"), and conjunctions ("Y2.S1.WD.IT.13 and 14").
 * Ignores illustrative examples like "Example: Y2.S1.WD.IT.01".
 */
function extractAcademicGroups(lower) {
    if (!lower) return [];

    // Strip illustrative examples like "e.g. Y2.S1.WD.IT.01" or "Example: Y2.S1.WD.IT.01"
    const cleanedLower = lower.replace(/\b(?:example|e\.g\.|eg|for\s+example|format)\s*[:\-]?\s*(?:y[1-4][\s._-]*s[1-2][\s._-]*)?(?:wd|we)[\s._-]*(?:[a-z]{2,5}[\s._-]*)?\d+(?:\.\d+)?/gi, ' ');

    const groups = [];
    const seen = new Set();

    const addGroup = (batchShort, rawGroup) => {
        const entry = createGroupEntry(batchShort, rawGroup);
        const key = `${entry.batchShort}:${entry.groupCanonical}:${entry.groupRaw}`;
        if (!seen.has(key)) {
            seen.add(key);
            groups.push(entry);
        }
    };

    // Match group codes with '.', '_', or ' ' separators, optional faculty (IT/SE/DS/etc. or omitted like Y1.S2.WD.07.02 or WE.02.02),
    // optional "group"/"grp" word (e.g. "WD Group 12.1"),
    // plus optional trailing range/conjunction (e.g. "-09", "and 14", "& 04")
    const fullCodeRegex = /\b(?:y[1-4][\s._-]*s[1-2][\s._-]*)?(wd|we)(?:[\s._-]+(?:it|se|cs|ds|csne|ise|im|cy|bm|en|ai|is))?(?:[\s._-]+(?:group|grp))?[\s._-]+(\d{1,4}(?:\.\d{1,2})?)(?:\s*(?:(?:\-|to)\s*(?:y[1-4][\s._-]*s[1-2][\s._-]*(?:wd|we)(?:[\s._-]+[a-z]{2,5})?[\s._-]+)?(\d{1,2})|(?:,|&|\band\b)\s*(\d{1,2}(?:\.\d{1,2})?)))?\b/gi;

    let match;
    while ((match = fullCodeRegex.exec(cleanedLower)) !== null) {
        const batchShort = match[1].toLowerCase();
        const rawGroup = match[2];
        const rangeEndStr = match[3];
        const conjSecondStr = match[4];

        // Guard against matching random prose like "we 1" unless it has leading zero, dot, 4-digits, group keyword, or Y1S1/faculty context
        const fullMatchStr = match[0];
        const hasExplicitCodeStructure = /[._]/.test(fullMatchStr) ||
            /\by[1-4]/i.test(fullMatchStr) ||
            /\b(?:it|se|cs|ds|csne|ise|im|cy|bm|en|ai|is|group|grp)\b/i.test(fullMatchStr) ||
            /^0\d/.test(rawGroup);
        if (!hasExplicitCodeStructure) continue;

        addGroup(batchShort, rawGroup);

        if (rangeEndStr && !rawGroup.includes('.') && /^\d{1,2}$/.test(rawGroup)) {
            const start = parseInt(rawGroup, 10);
            const end = parseInt(rangeEndStr, 10);
            if (!isNaN(start) && !isNaN(end) && start <= end && end - start <= 25) {
                for (let i = start; i <= end; i++) {
                    addGroup(batchShort, String(i).padStart(2, '0'));
                }
            }
        }

        if (conjSecondStr) {
            addGroup(batchShort, conjSecondStr);
        }
    }

    return groups;
}

/**
 * Parses the user's configured groupId into a normalized representation.
 */
function parseUserGroup(groupIdStr) {
    if (!groupIdStr) return null;
    const raw = groupIdStr.trim().toLowerCase();
    if (!raw) return null;

    // Support Business Faculty "Batch 2 Group 3" / "B2 G3" format as well as IT "Y2.S1.WD.IT.01.02" / "01.02" / "2"
    const bmBatchGroupMatch = raw.match(/^(?:batch|bacth|b)\s*(\d{1,2})(?:\s*[,/\-]?\s*(?:group|grp|g)\s*(\d{1,2}))?$/i);
    if (bmBatchGroupMatch) {
        const bNum = parseInt(bmBatchGroupMatch[1], 10);
        const gNum = bmBatchGroupMatch[2] ? parseInt(bmBatchGroupMatch[2], 10) : null;
        const canonical = gNum !== null ? `${bNum}.${gNum}` : String(bNum);
        return {
            raw,
            cleaned: canonical,
            digitsOnly: gNum !== null ? `${bNum}${gNum}` : String(bNum),
            normCode: canonical.replace(/\./g, ''),
            canonical,
            leadNorm: String(bNum),
            batchNum: bNum,
            subGroupNum: gNum
        };
    }

    // Strip optional prefix like "y2.s1.wd.it." or "wd.it." or "batch "
    const cleaned = raw
        .replace(/^(?:y[1-4][\s._-]*s[1-2][\s._-]*)?(?:wd|we)(?:[\s._-]+[a-z]{2,5})?[\s._-]*/i, '')
        .replace(/^(?:batch|bacth)\s*/i, '')
        .replace(/^b(\d+)$/i, '$1')
        .trim();

    if (!cleaned) return null;

    const digitsOnly = cleaned.replace(/\./g, '');
    const isSingleBatchNumber = /^\d{1,2}$/.test(cleaned) && parseInt(cleaned, 10) <= 20;
    let batchNum = isSingleBatchNumber ? parseInt(cleaned, 10) : null;
    const normCode = digitsOnly.replace(/^0+/, '') || '0';
    const canonical = normalizeGroupSegments(cleaned);
    const leadSegment = cleaned.includes('.')
        ? cleaned.split('.')[0]
        : (/^\d{4}$/.test(cleaned) ? cleaned.slice(0, 2) : cleaned);
    const leadNorm = (leadSegment || '').replace(/^0+/, '') || '0';

    let subGroupNum = null;
    if (cleaned.includes('.')) {
        const parts = cleaned.split('.').filter(Boolean);
        if (parts.length === 2 && parseInt(parts[0], 10) <= 20) {
            batchNum = parseInt(parts[0], 10);
            subGroupNum = parseInt(parts[1], 10);
        }
    }

    return {
        raw,
        cleaned,
        digitsOnly,
        normCode,
        canonical,
        leadNorm,
        batchNum,
        subGroupNum
    };
}

/**
 * Detects whether an item has an explicit Weekday indicator (excluding "regular", which means Regular intake/exam on Courseweb).
 */
function hasWeekdayIndicator(text, lower) {
    if (!lower) return false;
    return /\b(?:weekday|wd)\b/i.test(lower) ||
        /[._-]wd[._-]/i.test(lower) ||
        /\bwd[\s._-]+(?:it|se|cs|ds|csne|ise|im|cy|bm|en)\b/i.test(lower) ||
        /\b(?:monday|tuesday|wednesday|thursday|friday)[\s._-]+batch(?:[\s._-]|$)/i.test(lower);
}

/**
 * Detects whether an item has an explicit Weekend indicator without false-matching the English pronoun "We" / "we".
 */
function hasWeekendIndicator(text, lower) {
    if (!lower) return false;
    // Case-sensitive uppercase "WE" (e.g. "Malabe WE", "Y2.S1.WE.IT.01", "Batch 2, 3, WE")
    if (text && /\bWE\b/.test(text)) return true;
    return /\bweekend\b/i.test(lower) ||
        /[._-]we[._-]/i.test(lower) ||
        /\bwe[\s._-]+(?:it|se|cs|ds|csne|ise|im|cy|bm|en|batch|group|students|quiz|tute|tutorial|lecture|lab|session)\b/i.test(lower) ||
        /\b(?:malabe|metro|kandy|matara|kurunegala|jaffna|northern)\s*[\-\u2013\u2014:]\s*we\b/i.test(lower);
}

/**
 * Extracts and caches the clean text of an element (excluding Moodle's screen-reader "Select activity ..." prefix)
 * and inserts spaces around HTML tag boundaries so adjacent tags like `</ul><strong>Matara</strong><ul>` never concatenate into `"AllocationMataraMatara"`.
 */
function getCleanActivityText(element) {
    if (!element) return '';
    const childCount = element.childNodes ? element.childNodes.length : 0;
    const rawTextLen = element.textContent ? element.textContent.length : 0;
    const cached = CLEAN_TEXT_CACHE.get(element);
    if (cached && cached.childCount === childCount && cached.rawTextLen === rawTextLen) {
        return cached.text;
    }

    const clone = element.cloneNode(true);
    clone.querySelectorAll('.sr-only, .accesshide, .visually-hidden, [data-region="activity-information"]').forEach(el => el.remove());

    // Ensure adjacent elements without whitespace between tags do not concatenate words across tag boundaries
    clone.querySelectorAll('*').forEach(el => {
        el.insertBefore(document.createTextNode(' '), el.firstChild);
        el.appendChild(document.createTextNode(' '));
    });

    const text = (clone.textContent || '')
        .replace(/^\s*Select activity\s+/i, '')
        .replace(/\s+/g, ' ')
        .trim();

    CLEAN_TEXT_CACHE.set(element, { childCount, rawTextLen, text });
    return text;
}

/**
 * Determines if an activity is an assignment submission link (for Issue #4: Hide Submission Links).
 * Preserves assignment specification PDFs, marking rubrics, topic allocations, and marks sheets.
 */
function isSubmissionActivity(activity, lower) {
    if (!activity) return false;

    const isAssignMod = activity.classList.contains('modtype_assign') ||
        activity.classList.contains('assign') ||
        activity.classList.contains('modtype_turnitintooltwo') ||
        Boolean(activity.querySelector('a[href*="/mod/assign/"], a[href*="/mod/turnitintooltwo/"]'));

    if (isAssignMod) return true;

    // Also catch URL/feedback activities explicitly titled as submission links/forms
    if (/\b(?:submission\s+link|submit\s+here|submission\s+portal)\b/i.test(lower)) {
        return true;
    }

    return false;
}

/**
 * Protects universal core learning materials (Lecture Slides, Tutorials, Module Outlines, Delivery Schedules,
 * and general Notices/Rescheduled Announcements) that do not contain any campus, batch, or group restrictions.
 */
function isCoreLearningMaterial(lower, mentionedCampuses, batchNumbers, academicGroups, hasWeekdayWord, hasWeekendWord) {
    if (mentionedCampuses.length > 0 || batchNumbers.length > 0 || academicGroups.length > 0 || hasWeekdayWord || hasWeekendWord) {
        return false;
    }
    if (/\b(?:lecture\s*slides?|lesson\s*\d*|tutorials?\b|tutes?\b|module\s*outline|delivery\s*schedule|marking\s*rubric|past\s*papers?|model\s*papers?)\b/i.test(lower)) {
        return true;
    }
    const ignoreKws = getMergedIgnoreKeywords();
    if (ignoreKws.some(kw => containsKeyword(lower, kw))) {
        return true;
    }
    return false;
}

/**
 * Core filtering rule evaluator.
 * @param {string} text - Clean text of the activity/item
 * @param {string} lower - Lowercase clean text
 * @param {object} [context] - Optional section context flags:
 *   - `sectionHasRegionalCampusItems`: whether the current section has explicit items for the user's regional center
 *   - `sectionHasMyCampusBothBatches`: whether the current section explicitly separates `<userCampus> Weekday` and `<userCampus> Weekend`
 */
function shouldBlock(text, lower, context = {}) {
    if (!lower) return false;

    // 1. Custom Blacklist check (Highest priority)
    if (window.CONFIG.customBlacklist) {
        const blacklists = window.CONFIG.customBlacklist.split(',').map(k => k.trim().toLowerCase()).filter(Boolean);
        if (blacklists.some(keyword => lower.includes(keyword))) return true;
    }

    // 2. Custom Whitelist check
    if (window.CONFIG.customWhitelist) {
        const whitelists = window.CONFIG.customWhitelist.split(',').map(k => k.trim().toLowerCase()).filter(Boolean);
        if (whitelists.some(keyword => lower.includes(keyword))) return false;
    }

    const userCampus = (window.CONFIG.campus || 'malabe').toLowerCase();
    const userBatch = (window.CONFIG.batchType || 'weekday').toLowerCase();
    const userBatchShort = (window.CONFIG.batchTypeShort || (userBatch === 'weekend' ? 'we' : 'wd')).toLowerCase();
    const oppositeShort = userBatchShort === 'we' ? 'wd' : 'we';
    const userGroup = parseUserGroup(window.CONFIG.groupId);

    // 3. Campus resolution with full alias normalization & exclusion handling
    const excludedCampuses = getExcludedCampuses(lower);
    if (excludedCampuses.includes(userCampus)) {
        return true;
    }

    // Strip tangential remarks like "(new date as per the request of Matara Centre)" and exclusion clauses
    // ("excluding Kandy Uni") so excluded campuses are not treated as targeted campuses
    const lowerForCampus = lower
        .replace(/\b(?:as\s+per\s+the\s+)?request\s+of\s+(?:malabe|metro|kandy|kurunegala|kurunegale|kurunagala|matara|mathara|jaffna|northern|nothern)(?:\s+(?:uni|center|centre|campus))?/gi, ' ')
        .replace(/\b(?:excluding|except(?:\s+for)?|other\s+than)\s+[a-z0-9\s,&/.-]{2,45}/gi, ' ');
    const mentionedCampuses = getMentionedCampuses(lowerForCampus);

    // Multi-campus staff directories or general instructions listing 4+ campuses ("Lecturers of BM1014...", "Welcome to BM1030...", "Mid Quiz Instructions...")
    const isUniversalMultiCampusDirectory = mentionedCampuses.length >= 4;
    const mentionsAllOrOtherCampuses = isUniversalMultiCampusDirectory ||
        /\b(?:other|all)\s+(?:campuses|centers|centres|batches|unis)\b/i.test(lower) ||
        /\bcenter\s+repeats\b/i.test(lower);

    // If an item says "All centres excluding Kandy Uni" and user is NOT Kandy, keep it for local campuses
    if (excludedCampuses.length > 0 && mentionsAllOrOtherCampuses && !FOREIGN_UNI_PROGRAMMES.has(userCampus)) {
        return false;
    }

    const hasMyCampus = mentionedCampuses.includes(userCampus) || mentionsAllOrOtherCampuses;
    const hasForeignCampus = mentionedCampuses.some(c => c !== userCampus);
    const isAggregatedCampusList = hasMyCampus && hasForeignCampus;

    // 4. Batch & Group resolution
    const batchNumbers = extractBatchNumbers(lower);
    const batchSubGroups = extractBatchSubGroups(lower);
    const academicGroups = extractAcademicGroups(lower);

    const hasWeekdayExplicit = hasWeekdayIndicator(text, lower);
    const hasWeekendExplicit = hasWeekendIndicator(text, lower);

    // Foreign university collaborative programmes (Deakin, Curtin, LJMU, Bedfordshire, Global Pathways):
    // Do not follow SLIIT's local WD/WE batch system. Keep partner-specific & universal items; block local-only items.
    if (FOREIGN_UNI_PROGRAMMES.has(userCampus)) {
        if (mentionedCampuses.includes(userCampus)) {
            return false;
        }
        if (hasForeignCampus && !isUniversalMultiCampusDirectory) {
            return true;
        }
        if (/\ball\s+(?:the\s+)?batches\b/i.test(lower) || isUniversalMultiCampusDirectory) {
            return false;
        }
        if (academicGroups.length > 0 || batchNumbers.length > 0 || hasWeekdayExplicit || hasWeekendExplicit) {
            return true;
        }
        return false;
    }

    // Numbered batches without an explicit Weekend marker (e.g. "Batch 01") represent Weekday batches.
    // Titles like "Malabe Weekend Batch 01" must stay classified strictly as Weekend.
    // Note: if an item says "COMPULSORY for all the WEEKDAY students ... A separate plan will be there for weekend students",
    // do not treat the incidental mention of "weekend students" in a separate-plan disclaimer as targeting the weekend cohort
    const lowerWithoutSeparateWeekendDisclaimer = lower.replace(/\b(?:separate\s+plan\s+will\s+be\s+there\s+for\s+weekend\s+students|however,?\s+weekend\s+students\s+are\s+encouraged\s+to\s+join)\b/gi, ' ');
    const effectiveHasWeekend = hasWeekendIndicator(text, lowerWithoutSeparateWeekendDisclaimer);

    const hasWeekday = hasWeekdayExplicit || (batchNumbers.length > 0 && !effectiveHasWeekend);
    const hasWeekend = effectiveHasWeekend;

    const hasMyBatchType = userBatch === 'weekend' ? hasWeekend : hasWeekday;
    const hasOppositeBatchType = userBatch === 'weekend' ? hasWeekday : hasWeekend;

    // Check if an item is a multi-cohort title joining a Batch + another Campus/Center
    // e.g. "Weekend Batch / Center Repeats & Northern Uni: 8.30 p.m." or "ITB Batch 01 and Matara Batch"
    const isMultiCohortBatchAndCampus = /\b(?:(?:weekend|weekday)\s+batch|(?:batch|bacth)\s*\d{1,2})\b[^a-z0-9]*(?:\/|&|\+|\band\b)/i.test(lower);
    const isMultiCohortMyBatch = hasMyBatchType && isMultiCohortBatchAndCampus &&
        (userBatch === 'weekend' || !userGroup || userGroup.batchNum === null || batchNumbers.includes(userGroup.batchNum));
    const isMultiCohortMyCampus = mentionedCampuses.includes(userCampus) && isMultiCohortBatchAndCampus;

    // 5. Block foreign campuses (unless my campus or my multi-cohort batch is also targeted)
    if (hasForeignCampus && !isAggregatedCampusList && !isMultiCohortMyBatch) {
        return true;
    }

    // If an item explicitly names the user's regional center (e.g., "Kandy Uni", "Matara", "Northern Uni - Batch 1",
    // "Y2.S1.WE.IT_Metro_Quiz"), regional centers often only have one cohort or combine with a specific batch.
    // Never block an item that explicitly names the user's regional campus unless the section explicitly splits
    // that regional campus into separate Weekday and Weekend items!
    const explicitlyTargetsMyRegionalCampus = userCampus !== 'malabe' && mentionedCampuses.includes(userCampus);
    if (explicitlyTargetsMyRegionalCampus && !context.sectionHasMyCampusBothBatches) {
        return false;
    }

    // Universal "ALL BATCHES" / "Final CA Marks ... released" / multi-campus directory notices
    if (isUniversalMultiCampusDirectory || /\ball\s+(?:the\s+)?batches\b/i.test(lower) || /\bmarks\b.*\bhav[e]?\s+been\s+released\b/i.test(lower)) {
        return false;
    }

    // 6. Academic group code checks (e.g. Y2.S1.WD.IT.01.02)
    if (academicGroups.length > 0) {
        const myBatchGroups = academicGroups.filter(g => g.batchShort === userBatchShort);
        const oppBatchGroups = academicGroups.filter(g => g.batchShort === oppositeShort);

        // For regional centers that only have Weekday batches (Kandy, Matara, Kurunegala),
        // do not hide shared WD group resources (like LECTURE LINKS Y2.S1.WD.IT.01..15) if no campus is mentioned
        const isWeekdayOnlyRegionalFallback = WEEKDAY_ONLY_REGIONAL_CENTERS.has(userCampus) &&
            mentionedCampuses.length === 0 &&
            oppBatchGroups.every(g => g.batchShort === 'wd');

        if (oppBatchGroups.length > 0 && myBatchGroups.length === 0 && !isAggregatedCampusList && !isWeekdayOnlyRegionalFallback) {
            return true;
        }

        const groupsToCheck = myBatchGroups.length > 0 ? myBatchGroups : (isWeekdayOnlyRegionalFallback ? oppBatchGroups : []);
        if (userGroup && groupsToCheck.length > 0) {
            // If the activity lists many groups (e.g. LECTURE LINKS with 6+ groups) and user is at a regional center, keep it visible
            const isBroadSharedLectureList = userCampus !== 'malabe' && mentionedCampuses.length === 0 && groupsToCheck.length >= 5;
            if (!isBroadSharedLectureList) {
                const matchesMyGroup = groupsToCheck.some(g =>
                    g.groupRaw.toLowerCase() === userGroup.cleaned ||
                    g.groupNorm === userGroup.normCode ||
                    g.groupCanonical === userGroup.canonical ||
                    g.groupRaw.replace(/\./g, '') === userGroup.digitsOnly ||
                    (userGroup.batchNum !== null && g.groupLeadNorm === String(userGroup.batchNum)) ||
                    (!g.groupCanonical.includes('.') && g.groupLeadNorm === userGroup.leadNorm)
                );
                if (!matchesMyGroup) return true;
            }
        }
    }

    // 7. Malabe vs Regional lab/batch code isolation (e.g. Y2S1.B1, Y2S1.LAB_01)
    if (userCampus === 'malabe') {
        const regionalCodeRegexes = [/\by[1-4]\.?s[1-2]\.b\d+\b/i, /\by[1-4]\.?s[1-2]\.lab_\w+\b/i];
        if (regionalCodeRegexes.some(r => r.test(lower)) && !hasMyCampus) {
            return true;
        }
    }

    // 8. Numbered Batches (Batch 1, Batch 2, Batch 3, Batch 02 + Weekend Batch)
    if (batchNumbers.length > 0) {
        // If user is at a regional center and the section HAS dedicated regional center items (e.g. BM1041 Online Quiz),
        // then unqualified "Batch 1 / Batch 2 / Batch 3" items are Malabe weekday batches and should be hidden
        if (userCampus !== 'malabe' && !hasMyCampus && context.sectionHasRegionalCampusItems) {
            if (!userGroup || userGroup.batchNum === null || !batchNumbers.includes(userGroup.batchNum)) {
                if (!(userBatch === 'weekend' && hasWeekend)) {
                    return true;
                }
            }
        }

        if (userBatch === 'weekend') {
            // Weekend student: block numbered weekday batches unless Weekend is ALSO in this item
            // OR the user is at a weekday-only regional center and the section has no regional/weekend items
            const allowForWeekdayOnlyCenter = WEEKDAY_ONLY_REGIONAL_CENTERS.has(userCampus) &&
                mentionedCampuses.length === 0 &&
                !context.sectionHasRegionalCampusItems &&
                !context.sectionHasWeekendItems;
            if (!hasWeekend && !allowForWeekdayOnlyCenter) return true;
        } else {
            // Weekday student: if user configured a specific batch/group number (e.g. "1", "2", "3", or "Batch 2 Group 3"), filter out other batches
            if (userGroup && userGroup.batchNum !== null) {
                if (!batchNumbers.includes(userGroup.batchNum)) {
                    return true;
                }
                // If both the item and the user specify a Business Faculty sub-group (e.g. "Batch 2 Group 3" vs "Batch 2 Group 4"), filter out mismatched sub-groups
                if (userGroup.subGroupNum !== null && batchSubGroups.length > 0) {
                    const matchesSubGroup = batchSubGroups.some(sg =>
                        sg.batchNum === userGroup.batchNum && sg.groupNum === userGroup.subGroupNum
                    );
                    if (!matchesSubGroup) return true;
                }
            }
        }
    }

    // 9. Opposite batch type check (Weekday vs Weekend)
    if (hasOppositeBatchType && !hasMyBatchType && !isAggregatedCampusList && !isMultiCohortMyCampus) {
        // If the user is at a regional center that only has Weekday batches (Kandy, Matara, Kurunegala)
        // and the item is an unqualified Weekday item (or a shared Weekday item when the section has no Weekend items), do not hide it
        const isSharedWeekdayGroupResource = WEEKDAY_ONLY_REGIONAL_CENTERS.has(userCampus) &&
            userBatch === 'weekend' &&
            hasWeekday &&
            mentionedCampuses.length === 0 &&
            (academicGroups.length > 0 || !context.sectionHasWeekendItems);
        if (!isSharedWeekdayGroupResource) {
            return true;
        }
    }

    return false;
}

function syncFilterDisplayMode() {
    const root = document.documentElement;
    if (!root) return;
    const isGhost = Boolean(window.CONFIG && window.CONFIG.ghostMode);
    root.classList.toggle('sf-mode-ghost', isGhost);
    root.classList.toggle('sf-mode-hide', !isGhost);
}

function applyHiding(element, shouldHide) {
    if (!element) return;
    if (shouldHide) {
        if (element.dataset.sfFiltered !== 'true') {
            element.dataset.sfFiltered = 'true';
        }
        if (!element.classList.contains('sf-filtered')) {
            element.classList.add('sf-filtered');
        }
    } else {
        if (element.dataset.sfFiltered !== undefined) {
            delete element.dataset.sfFiltered;
        }
        if (element.classList.contains('sf-filtered')) {
            element.classList.remove('sf-filtered');
        }
    }
}

function resetAllFilteredElements(root = document) {
    root.querySelectorAll('.sf-filtered, [data-sf-filtered]').forEach(el => {
        delete el.dataset.sfFiltered;
        el.classList.remove('sf-filtered');
    });
}

function isCourseViewPage() {
    const path = window.location.pathname || '';
    return path.includes('/course/view.php') || path.includes('/course/section.php');
}

/**
 * Determines whether a `.modtype_label` is a short structural divider heading (e.g. "Malabe Campus", "Kandy - Weekday")
 * rather than a standalone prose announcement/notice banner (e.g. "Dear Batch 1 Malabe Students, Your 24th July HRM session...").
 */
function isStructuralSectionDivider(activity, cleanText, lower) {
    if (!activity || !activity.classList || !activity.classList.contains('modtype_label')) return false;
    if (!cleanText || cleanText.length > 85) return false;
    // Prose notices/announcements are standalone items, NOT section headers for subsequent activities
    if (/\b(?:dear\b|please\s+note|will\s+be\s+held|will\s+held|rescheduled|regards|thank\s+you|students\s+must|kindly|guidelines|venue|time\s+slots|if\s+you\s+have|uploaded\s+schedule|allocated\s+venue)\b/i.test(lower)) {
        return false;
    }
    return true;
}

/**
 * Wraps bare non-empty text nodes that are siblings of block lists (<ul>/<ol>/<p>/<strong>/<h4>-<h6>) inside `.no-overflow`
 * (such as `<h5>Malabe Weekday<ul>...</ul><strong>Malabe Weekend</strong>...</h5>` in IT2011)
 * so they can be cleanly filtered alongside `<p>`, `<strong>`, and `<li>` sub-items.
 */
function normalizeInnerSubItemHeadings(noOverflow) {
    if (!noOverflow || noOverflow.dataset.sfNormalizedHeadings === 'true') return;
    // Wrap non-empty text nodes that are siblings of block elements (ul, ol, p, strong, h1-h6) inside .no-overflow or its descendants
    const containers = [noOverflow, ...Array.from(noOverflow.querySelectorAll('*'))];
    containers.forEach(container => {
        if (['A', 'SCRIPT', 'STYLE'].includes(container.tagName)) return;
        if (container.tagName === 'LI' && container.classList.contains('activity')) return;
        if (container.tagName === 'LI' && !container.querySelector('ul, ol')) return;
        const hasSubItemSibling = Array.from(container.children).some(c =>
            ['UL', 'OL', 'P', 'STRONG', 'H4', 'H5', 'H6', 'DIV'].includes(c.tagName)
        );
        if (!hasSubItemSibling) return;
        Array.from(container.childNodes).forEach(node => {
            if (node.nodeType === 3 && node.textContent && node.textContent.trim().length > 1) {
                const span = document.createElement('span');
                span.className = 'sf-inline-text-node';
                container.insertBefore(span, node);
                span.appendChild(node);
            }
        });
    });
    noOverflow.dataset.sfNormalizedHeadings = 'true';
}

function cleanCoursePage() {
    if (!isCourseViewPage()) return { total: 0, hidden: 0, submissionsHidden: 0 };

    const courseContainer = document.querySelector('.course-content') || document.querySelector('#region-main');
    if (!courseContainer) return { total: 0, hidden: 0, submissionsHidden: 0 };

    // If extension is temporarily paused, filter is disabled, or welcome setup not yet completed, restore all elements cleanly
    if (window.SF_TEMPORARILY_DISABLED || !window.CONFIG || !window.CONFIG.enabled || !window.CONFIG.hasSeenWelcome) {
        resetAllFilteredElements(courseContainer);
        window.SF_LAST_STATS = { total: 0, hidden: 0, submissionsHidden: 0 };
        return window.SF_LAST_STATS;
    }

    syncFilterDisplayMode();

    const userCampus = (window.CONFIG.campus || 'malabe').toLowerCase();
    const userBatch = (window.CONFIG.batchType || 'weekday').toLowerCase();
    const oppositeFull = userBatch === 'weekend' ? 'weekday' : 'weekend';
    const hideSubmissions = Boolean(window.CONFIG.hideSubmissions);

    const customBlacklists = window.CONFIG.customBlacklist
        ? window.CONFIG.customBlacklist.split(',').map(k => k.trim().toLowerCase()).filter(Boolean)
        : [];
    const customWhitelists = window.CONFIG.customWhitelist
        ? window.CONFIG.customWhitelist.split(',').map(k => k.trim().toLowerCase()).filter(Boolean)
        : [];

    let totalActivities = 0;
    let hiddenActivities = 0;
    let submissionsHiddenCount = 0;
    const pendingWrites = new Map();
    const plannedHide = new Set();

    const queueWrite = (el, hide) => {
        if (!el) return;
        pendingWrites.set(el, Boolean(hide));
        if (hide) plannedHide.add(el);
        else plannedHide.delete(el);
    };

    const queueResetDescendants = (rootEl) => {
        if (!rootEl) return;
        rootEl.querySelectorAll('.sf-filtered, [data-sf-filtered]').forEach(el => queueWrite(el, false));
    };

    // Group activities by section so `activeCampus` and `activeBatch` NEVER leak across sections!
    const sections = Array.from(courseContainer.querySelectorAll('li.section, div.section, .course-section'));
    const processedActivities = new Set();

    const processActivityList = (activityNodes, isSectionZero = false) => {
        let activeCampus = 'all';
        let activeBatch = 'all';

        // Pre-scan the section to detect whether this section has dedicated items for the user's regional center
        // or explicitly separates `<userCampus> Weekday` and `<userCampus> Weekend`
        let sectionHasRegionalCampusItems = false;
        let sectionHasMyCampusWeekday = false;
        let sectionHasMyCampusWeekend = false;
        let sectionHasWeekendItems = false;

        activityNodes.forEach(act => {
            const t = getCleanActivityText(act);
            const l = t.toLowerCase();
            const camps = getMentionedCampuses(l);
            const isWd = hasWeekdayIndicator(t, l) || extractBatchNumbers(l).length > 0;
            const isWe = hasWeekendIndicator(t, l);
            if (isWe) sectionHasWeekendItems = true;
            if (userCampus !== 'malabe' && camps.includes(userCampus)) {
                sectionHasRegionalCampusItems = true;
                if (camps.length === 1) {
                    if (isWd && !isWe) sectionHasMyCampusWeekday = true;
                    if (isWe && !isWd) sectionHasMyCampusWeekend = true;
                }
            }
        });

        const sectionContext = {
            sectionHasRegionalCampusItems,
            sectionHasMyCampusBothBatches: sectionHasMyCampusWeekday && sectionHasMyCampusWeekend,
            sectionHasWeekendItems
        };

        activityNodes.forEach(activity => {
            if (processedActivities.has(activity)) return;
            processedActivities.add(activity);

            // Protect selector controls, dropdowns, navigation drawers, and Moodle forms
            if (activity.closest('select, .dropdown, .dropdown-menu, .groupselector, .singleselect, form, nav, header')) return;
            if (activity.querySelector('select, form, .groupselector, .singleselect')) return;

            totalActivities++;

            const text = getCleanActivityText(activity);
            const lower = text.toLowerCase();

            const mentionedCampuses = getMentionedCampuses(lower);
            const batchNumbers = extractBatchNumbers(lower);
            const academicGroups = extractAcademicGroups(lower);
            const hasWeekdayWord = hasWeekdayIndicator(text, lower);
            const hasWeekendWord = hasWeekendIndicator(text, lower);

            const isDivider = !isSectionZero && isStructuralSectionDivider(activity, text, lower);

            if (isDivider) {
                const hasWeekdayInDivider = hasWeekdayWord || (batchNumbers.length > 0 && !hasWeekendWord);
                const hasBothBatches = hasWeekdayInDivider && hasWeekendWord;
                const hasMyBatchInDivider = userBatch === 'weekend' ? hasWeekendWord : hasWeekdayInDivider;
                const hasOppBatchInDivider = userBatch === 'weekend' ? hasWeekdayInDivider : hasWeekendWord;

                if (mentionedCampuses.length > 0 || hasMyBatchInDivider || hasOppBatchInDivider) {
                    if (mentionedCampuses.length > 1) {
                        activeCampus = 'all';
                    } else if (mentionedCampuses.length === 1) {
                        activeCampus = mentionedCampuses[0];
                    } else {
                        activeCampus = 'all';
                    }

                    if (hasBothBatches) {
                        activeBatch = 'all';
                    } else if (hasMyBatchInDivider) {
                        activeBatch = userBatch;
                    } else if (hasOppBatchInDivider) {
                        activeBatch = oppositeFull;
                    } else {
                        activeBatch = 'all';
                    }
                } else {
                    activeCampus = 'all';
                    activeBatch = 'all';
                }
            }

            let shouldHide = false;
            let hiddenBySubmissionToggle = false;
            let forcedByCustom = null;

            if (customBlacklists.some(kw => lower.includes(kw))) forcedByCustom = true;
            if (customWhitelists.some(kw => lower.includes(kw))) forcedByCustom = false;

            const isAnnouncementsForum = activity.classList.contains('modtype_forum') && /\bannouncements?\b/i.test(lower);
            const isCoreMaterial = isCoreLearningMaterial(lower, mentionedCampuses, batchNumbers, academicGroups, hasWeekdayWord, hasWeekendWord);

            if (forcedByCustom !== null) {
                shouldHide = forcedByCustom;
            } else if (isAnnouncementsForum) {
                shouldHide = false;
            } else if (hideSubmissions && isSubmissionActivity(activity, lower)) {
                shouldHide = true;
                hiddenBySubmissionToggle = true;
            } else if (isCoreMaterial) {
                // Never allow sticky section state to hide universal lecture slides, tutorials, module outlines, or general notices
                shouldHide = false;
            } else if (shouldBlock(text, lower, sectionContext)) {
                shouldHide = true;
            } else if (!isDivider && activeCampus !== 'all' && activeCampus !== userCampus && mentionedCampuses.length === 0) {
                shouldHide = true;
            } else if (!isDivider && activeBatch !== 'all' && activeBatch !== userBatch && mentionedCampuses.length === 0 && !hasWeekdayWord && !hasWeekendWord && batchNumbers.length === 0) {
                shouldHide = true;
            }

            if (isDivider && forcedByCustom === null) {
                if ((activeCampus !== 'all' && activeCampus !== userCampus) ||
                    (activeBatch !== 'all' && activeBatch !== userBatch && !(userCampus !== 'malabe' && activeCampus === userCampus && !sectionContext.sectionHasMyCampusBothBatches))) {
                    shouldHide = true;
                }
            }

            if (shouldHide) {
                hiddenActivities++;
                if (hiddenBySubmissionToggle) submissionsHiddenCount++;
                // Reset any previously filtered inner elements so they don't double-dim (0.25 * 0.25) when the parent is dimmed
                queueResetDescendants(activity);
            }

            queueWrite(activity, shouldHide);

            // Filter multi-item inner lists (e.g. multiple <li>, <p>, <strong>, or inline heading nodes inside a single visible activity)
            // Only filter inner sub-items when .no-overflow actually contains multiple clickable <a> links (such as IT2011 Group Details or BM1042 Student Feedback Forms)
            if (!shouldHide) {
                const noOverflow = activity.querySelector('.no-overflow');
                if (noOverflow) {
                    const hasMultipleLinks = noOverflow.querySelectorAll('a[href]').length > 1;
                    if (hasMultipleLinks) {
                        normalizeInnerSubItemHeadings(noOverflow);
                        const candidateLists = noOverflow.querySelectorAll('li, p, strong, .sf-inline-text-node');
                        if (candidateLists.length > 1) {
                            candidateLists.forEach(el => {
                                if (el.closest('select, .dropdown, .dropdown-menu, .groupselector, .singleselect, form, nav, header')) return;
                                // Skip <strong> or <p> elements that are nested inside an inner <li> (not the outer .activity) or <a>, or that wrap a <ul>/<ol>
                                const parentLi = el.tagName !== 'LI' ? el.closest('li') : null;
                                if (parentLi && parentLi !== activity) return;
                                if (el.tagName !== 'LI' && el.closest('a')) return;
                                if (el.querySelector('ul, ol')) return;
                                if (el.tagName === 'STRONG' && el.closest('p')) return;
                                const itemText = getCleanActivityText(el);
                                if (!itemText) return;

                                const itemLower = itemText.toLowerCase();
                                let itemHide = false;
                                if (customBlacklists.some(kw => itemLower.includes(kw))) itemHide = true;
                                else if (customWhitelists.some(kw => itemLower.includes(kw))) itemHide = false;
                                else if (shouldBlock(itemText, itemLower, sectionContext)) itemHide = true;
                                queueWrite(el, itemHide);
                            });
                            // Also hide/dim any <ul>/<ol> inside .no-overflow whose <li> children are ALL filtered
                            noOverflow.querySelectorAll('ul, ol').forEach(listEl => {
                                const lis = Array.from(listEl.querySelectorAll(':scope > li'));
                                if (lis.length > 0 && lis.every(li => plannedHide.has(li))) {
                                    if (!window.CONFIG || !window.CONFIG.ghostMode) {
                                        queueWrite(listEl, true);
                                    } else {
                                        queueWrite(listEl, false);
                                    }
                                } else {
                                    queueWrite(listEl, false);
                                }
                            });
                            const actionableLinksOrLis = Array.from(noOverflow.querySelectorAll('li, p')).filter(el => el.querySelector('a'));
                            if (actionableLinksOrLis.length > 1 && actionableLinksOrLis.every(el => plannedHide.has(el))) {
                                hiddenActivities++;
                                queueResetDescendants(activity);
                                queueWrite(activity, true);
                            }
                        }
                    }
                }
            }
        });
    };

    if (sections.length > 0) {
        sections.forEach(sec => {
            const isSecZero = sec.id === 'section-0' || sec.id === 'section-zero-container' || sec.dataset?.section === '0';
            const acts = sec.querySelectorAll('.activity, .subtile');
            if (acts.length > 0) {
                processActivityList(acts, isSecZero);
            }

            // Also filter entire non-zero sections whose section title explicitly targets another campus/batch
            // (e.g. "Attendance Batch 1", "Attendance Weekend Batch", "Guest session (Malabe)") when all inner activities are hidden or empty
            if (!isSecZero) {
                const headerEl = sec.querySelector('.sectionname, .section-title, h3');
                if (headerEl) {
                    const secTitle = getCleanActivityText(headerEl);
                    const secLower = secTitle.toLowerCase();
                    const secShouldBlock = shouldBlock(secTitle, secLower);
                    const visibleActsInSec = Array.from(acts).filter(a => !plannedHide.has(a));
                    queueWrite(sec, secShouldBlock && visibleActsInSec.length === 0);
                }
            }
        });
    }

    // Filter top-level `li.tile` elements in `format_tiles` courses (e.g. `li.tile#tile-11` "Quiz Malabe Center" in BM1045)
    const tiles = courseContainer.querySelectorAll('li.tile');
    tiles.forEach(tile => {
        if (tile.id === 'section-0' || tile.dataset?.section === '0') return;
        const titleEl = tile.querySelector('.tile-text, h3') || tile;
        const tileText = getCleanActivityText(titleEl);
        const tileLower = tileText.toLowerCase();
        totalActivities++;
        let tileHide = false;
        if (customBlacklists.some(kw => tileLower.includes(kw))) tileHide = true;
        else if (customWhitelists.some(kw => tileLower.includes(kw))) tileHide = false;
        else if (shouldBlock(tileText, tileLower)) tileHide = true;
        if (tileHide) hiddenActivities++;
        queueWrite(tile, tileHide);
    });

    // Fallback only if course page has no standard section containers
    if (sections.length === 0) {
        const remainingActivities = courseContainer.querySelectorAll('.activity, .subtile');
        if (remainingActivities.length > 0) {
            processActivityList(remainingActivities, false);
        }
    }

    // Single batched Write Pass (zero interleaved DOM reads/writes)
    pendingWrites.forEach((hide, el) => applyHiding(el, hide));

    window.SF_LAST_STATS = {
        total: totalActivities,
        hidden: hiddenActivities,
        submissionsHidden: submissionsHiddenCount
    };

    return window.SF_LAST_STATS;
}

const exportedCore = {
    CAMPUS_ALIASES,
    DUAL_SCHEDULE_CAMPUSES,
    WEEKDAY_ONLY_REGIONAL_CENTERS,
    FOREIGN_UNI_PROGRAMMES,
    containsKeyword,
    getMentionedCampuses,
    getExcludedCampuses,
    extractBatchNumbers,
    extractBatchSubGroups,
    extractAcademicGroups,
    parseUserGroup,
    hasWeekdayIndicator,
    hasWeekendIndicator,
    getCleanActivityText,
    isSubmissionActivity,
    isCoreLearningMaterial,
    isStructuralSectionDivider,
    isCourseViewPage,
    shouldBlock,
    syncFilterDisplayMode,
    applyHiding,
    cleanCoursePage,
    resetAllFilteredElements
};

if (typeof window !== 'undefined') {
    Object.assign(window, exportedCore);
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportedCore;
}
