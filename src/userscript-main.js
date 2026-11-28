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
