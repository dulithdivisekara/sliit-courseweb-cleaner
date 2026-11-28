const extApi = typeof browser !== 'undefined' ? browser : chrome;

const DEFAULT_CONFIG = {
    hasSeenWelcome: false,
    darkMode: false,
    enabled: true,
    ghostMode: true,
    hideSubmissions: false,
    campus: 'malabe',
    batchType: 'weekday',
    batchTypeShort: 'wd',
    groupId: '',
    customWhitelist: '',
    customBlacklist: ''
};

const PAUSE_KEY = 'temporarilyDisabled';
const storageApi = (extApi && extApi.storage && extApi.storage.sync)
    ? extApi.storage.sync
    : (extApi && extApi.storage ? extApi.storage.local : null);
const localStorageApi = (extApi && extApi.storage && extApi.storage.local) ? extApi.storage.local : null;

let darkReaderInitialized = false;
let darkReaderActive = false;
let preloadFallbackTimer = null;
let isMutatingDOM = false;
let isCleaning = false;
let courseObserver = null;
let observerDebounceTimer = null;
let closeSidePanelRef = null;
let updateThemeUIRef = null;
let syncFormFromConfigRef = null;

function setDarkReaderSheetsDisabled(disabled) {
    document.querySelectorAll('style.darkreader').forEach((el) => {
        if (el.sheet) el.sheet.disabled = disabled;
        el.disabled = disabled;
    });
    if (document.documentElement) {
        if (disabled) {
            document.documentElement.removeAttribute('data-darkreader-scheme');
        } else {
            document.documentElement.setAttribute('data-darkreader-scheme', 'dark');
        }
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
                /* Maintain SLIIT Courseweb Cleaner branding & UI */
                #sliit-filter-btn {
                    background-color: #f7b924 !important;
                    color: #212529 !important;
                    border: none !important;
                }
                #sliit-filter-btn:hover {
                    background-color: #e5a919 !important;
                }
                #sliit-filter-btn svg {
                    stroke: #212529 !important;
                }
                #sliit-filter-overlay {
                    background: rgba(0, 0, 0, 0.28) !important;
                }
                #sliit-filter-overlay.sf-welcome-backdrop {
                    background: rgba(0, 0, 0, 0.65) !important;
                }
                .sf-modal-container.sf-dark-theme {
                    background-color: #1e1e1e !important;
                    color: #f8f9fa !important;
                    border-top-color: #f7b924 !important;
                }
                #sliit-filter-modal.sf-side-panel.sf-dark-theme {
                    background-color: #1e1e1e !important;
                    color: #f8f9fa !important;
                    border-left-color: #f7b924 !important;
                    border-top: none !important;
                }
                .sf-dark-theme h3,
                .sf-dark-theme .sf-welcome-header h3 {
                    color: #f8f9fa !important;
                }
                .sf-dark-theme .sf-toggle-label {
                    color: #e9ecef !important;
                }
                .sf-dark-theme .sf-toggle-sub {
                    color: #adb5bd !important;
                }
                .sf-dark-theme .sf-input-label {
                    color: #ced4da !important;
                }
                .sf-dark-theme .sf-field-hint {
                    background-color: #26292e !important;
                    color: #f7b924 !important;
                    border-color: #3f444c !important;
                }
                .sf-dark-theme select, .sf-dark-theme input[type="text"] {
                    background-color: #2b2b2b !important;
                    color: #f8f9fa !important;
                    border-color: #444 !important;
                }
                .sf-dark-theme select:focus, .sf-dark-theme input[type="text"]:focus {
                    background-color: #333 !important;
                    border-color: #f7b924 !important;
                }
                .sf-dark-theme .sliit-btn-save {
                    background-color: #f7b924 !important;
                    color: #212529 !important;
                }
                .sf-dark-theme .sliit-btn-save:hover {
                    background-color: #e5a919 !important;
                }
                .sf-dark-theme .sliit-btn-cancel {
                    background-color: #333 !important;
                    color: #ced4da !important;
                }
                .sf-dark-theme .sliit-btn-cancel:hover {
                    background-color: #444 !important;
                }
                .sf-dark-theme .sf-footer a {
                    color: #f7b924 !important;
                }
                /* CourseWeb logo dark theme inversion */
                #header-logo .logo img,
                #loginlogo img,
                #logoimage {
                    filter: invert(1) !important;
                    mix-blend-mode: screen !important;
                }
                /* Dark scheme for native select elements & dropdowns */
                select, option, .dropdown-menu {
                    color-scheme: dark !important;
                }
                /* High-contrast yellow highlight for notices & announcements (e.g., red text on yellow highlight) */
                :is([data-darkreader-inline-bgcolor][style*="255, 207, 53"],
                    [data-darkreader-inline-bgcolor][style*="ffcf35" i],
                    [data-darkreader-inline-bgcolor][style*="255, 255, 0"],
                    [data-darkreader-inline-bgcolor][style*="ffff00" i],
                    [data-darkreader-inline-bgcolor][style*="yellow" i],
                    [data-darkreader-inline-bgcolor][style*="--darkreader-background-ffcf35"],
                    [style*="background-color: rgb(255, 207, 53)"],
                    [style*="background-color: #ffcf35" i],
                    [style*="background-color: rgb(255, 255, 0)"],
                    [style*="background-color: #ffff00" i],
                    [style*="background-color: yellow" i],
                    [style*="background: rgb(255, 207, 53)"],
                    [style*="background: #ffcf35" i],
                    [style*="background: rgb(255, 255, 0)"],
                    [style*="background: #ffff00" i]),
                :is([style*="239, 69, 64"], [style*="ef4540" i], [style*="255, 0, 0"], [style*="red" i]) :is([style*="255, 207, 53"], [style*="ffcf35" i], [style*="255, 255, 0"], [style*="yellow" i]),
                :is([style*="255, 207, 53"], [style*="ffcf35" i], [style*="255, 255, 0"], [style*="yellow" i]) :is([style*="239, 69, 64"], [style*="ef4540" i], [style*="255, 0, 0"], [style*="red" i]),
                :is([style*="239, 69, 64"], [style*="ef4540" i], [style*="255, 0, 0"], [style*="red" i]):is([style*="255, 207, 53"], [style*="ffcf35" i], [style*="255, 255, 0"], [style*="yellow" i]) {
                    background-color: #f7b924 !important;
                    color: #141517 !important;
                    padding: 1px 5px !important;
                    border-radius: 3px !important;
                    box-decoration-break: clone !important;
                    -webkit-box-decoration-break: clone !important;
                    text-decoration-color: #141517 !important;
                }
                :is([data-darkreader-inline-bgcolor][style*="255, 207, 53"],
                    [data-darkreader-inline-bgcolor][style*="ffcf35" i],
                    [data-darkreader-inline-bgcolor][style*="255, 255, 0"],
                    [data-darkreader-inline-bgcolor][style*="ffff00" i],
                    [data-darkreader-inline-bgcolor][style*="yellow" i],
                    [data-darkreader-inline-bgcolor][style*="--darkreader-background-ffcf35"],
                    [style*="background-color: rgb(255, 207, 53)"],
                    [style*="background-color: #ffcf35" i],
                    [style*="background-color: rgb(255, 255, 0)"],
                    [style*="background-color: #ffff00" i],
                    [style*="background-color: yellow" i],
                    [style*="background: rgb(255, 207, 53)"],
                    [style*="background: #ffcf35" i],
                    [style*="background: rgb(255, 255, 0)"],
                    [style*="background: #ffff00" i]) *,
                :is([style*="239, 69, 64"], [style*="ef4540" i], [style*="255, 0, 0"], [style*="red" i]) :is([style*="255, 207, 53"], [style*="ffcf35" i], [style*="255, 255, 0"], [style*="yellow" i]) *,
                :is([style*="255, 207, 53"], [style*="ffcf35" i], [style*="255, 255, 0"], [style*="yellow" i]) :is([style*="239, 69, 64"], [style*="ef4540" i], [style*="255, 0, 0"], [style*="red" i]) *,
                :is([style*="239, 69, 64"], [style*="ef4540" i], [style*="255, 0, 0"], [style*="red" i]):is([style*="255, 207, 53"], [style*="ffcf35" i], [style*="255, 255, 0"], [style*="yellow" i]) * {
                    color: #141517 !important;
                    text-decoration-color: #141517 !important;
                }
                u:has([data-darkreader-inline-bgcolor][style*="255, 207, 53"]),
                u:has([data-darkreader-inline-bgcolor][style*="ffcf35" i]),
                u:has([data-darkreader-inline-bgcolor][style*="255, 255, 0"]),
                u:has([style*="background-color: rgb(255, 207, 53)"]),
                u:has([style*="background-color: #ffcf35" i]) {
                    text-decoration-color: #141517 !important;
                }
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
            document.documentElement.classList.add('sf-dark-mode', 'sf-dark-mode-preload');
            document.documentElement.style.backgroundColor = '#181a1b';
            document.documentElement.style.colorScheme = 'dark';
        }
        waitForDarkReaderReady(true, darkReaderInitialized).then(() => {
            if (document.documentElement) {
                document.documentElement.classList.remove('sf-dark-mode-preload');
            }
        });
        preloadFallbackTimer = setTimeout(() => {
            if (document.documentElement) {
                document.documentElement.classList.remove('sf-dark-mode-preload');
            }
        }, 1500);
    } else {
        if (document.documentElement) {
            document.documentElement.classList.remove('sf-dark-mode', 'sf-dark-mode-preload');
            if (document.documentElement.style.backgroundColor === 'rgb(24, 26, 27)') {
                document.documentElement.style.backgroundColor = '';
            }
            if (document.documentElement.style.colorScheme === 'dark') {
                document.documentElement.style.colorScheme = '';
            }
        }
    }
}

function syncLocalCache() {
    try {
        localStorage.setItem('sf_darkMode', window.CONFIG && window.CONFIG.darkMode ? 'true' : 'false');
        localStorage.setItem('sf_paused', window.SF_TEMPORARILY_DISABLED ? 'true' : 'false');
        localStorage.setItem('sf_initialized', window.CONFIG && window.CONFIG.hasSeenWelcome ? 'true' : 'false');
        if (window.CONFIG) {
            localStorage.setItem('sf_config_cache', JSON.stringify(window.CONFIG));
        }
    } catch (_e) {}
}

function tagYellowNoticeHighlights() {
    document.querySelectorAll('.no-overflow [style], .course-content [style]').forEach((el) => {
        if (el.classList.contains('sf-notice-highlight')) return;
        const s = (el.getAttribute('style') || '').toLowerCase();
        if (s.includes('ffcf35') || s.includes('255, 207, 53') || s.includes('ffff00') || s.includes('255, 255, 0') || s.includes('yellow')) {
            el.classList.add('sf-notice-highlight');
        }
    });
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

function applyTemporaryPauseState(isPaused) {
    window.SF_TEMPORARILY_DISABLED = Boolean(isPaused);
    syncLocalCache();

    const effectiveDark = !window.SF_TEMPORARILY_DISABLED && Boolean(window.CONFIG && window.CONFIG.darkMode);
    setAntiFlashTheme(effectiveDark);
    applyDarkReader(effectiveDark);

    const btn = document.getElementById('sliit-filter-btn');
    if (btn) {
        btn.classList.toggle('sf-hidden-paused', window.SF_TEMPORARILY_DISABLED);
    }
    if (window.SF_TEMPORARILY_DISABLED && typeof closeSidePanelRef === 'function') {
        closeSidePanelRef();
    }
    if (typeof updateThemeUIRef === 'function' && window.CONFIG) {
        updateThemeUIRef(effectiveDark);
    }
    syncObserverLifecycle();
    runCleanGuarded();
}

// 0ms synchronous state hydration from localStorage at document_end
let cachedPaused = false;
let cachedConfig = null;
try {
    cachedPaused = localStorage.getItem('sf_paused') === 'true';
    const rawCached = localStorage.getItem('sf_config_cache');
    if (rawCached) cachedConfig = JSON.parse(rawCached);
} catch (_e) {}

window.SF_TEMPORARILY_DISABLED = cachedPaused;
if (cachedConfig) {
    window.CONFIG = { ...DEFAULT_CONFIG, ...cachedConfig };
}

if (!cachedPaused && window.CONFIG && window.CONFIG.darkMode) {
    setAntiFlashTheme(true);
    applyDarkReader(true);
}

// Immediate synchronous filter pass at document_end (when not paused)
if (!cachedPaused && window.CONFIG && window.CONFIG.enabled && window.CONFIG.hasSeenWelcome) {
    runCleanGuarded();
}

// Top-level cross-tab & toolbar-click reactive storage listener (no race conditions)
if (extApi && extApi.storage && extApi.storage.onChanged) {
    extApi.storage.onChanged.addListener((changes, areaName) => {
        if (areaName === 'local') {
            if (changes[PAUSE_KEY]) {
                applyTemporaryPauseState(Boolean(changes[PAUSE_KEY].newValue));
            }
            if (changes.remoteRules) {
                window.REMOTE_RULES = changes.remoteRules.newValue || null;
                runCleanGuarded();
            }
            return;
        }

        if (areaName === 'sync' || areaName === 'local') {
            const nextConfig = { ...(window.CONFIG || DEFAULT_CONFIG) };
            let configChanged = false;
            for (const key of Object.keys(DEFAULT_CONFIG)) {
                if (changes[key]) {
                    nextConfig[key] = changes[key].newValue !== undefined ? changes[key].newValue : DEFAULT_CONFIG[key];
                    configChanged = true;
                }
            }
            if (configChanged) {
                const prevDark = Boolean(window.CONFIG && window.CONFIG.darkMode);
                window.CONFIG = nextConfig;
                syncLocalCache();
                const effectiveDark = !window.SF_TEMPORARILY_DISABLED && Boolean(window.CONFIG.darkMode);
                if (prevDark !== Boolean(window.CONFIG.darkMode) || effectiveDark !== darkReaderActive) {
                    setAntiFlashTheme(effectiveDark);
                    applyDarkReader(effectiveDark);
                    if (typeof updateThemeUIRef === 'function') {
                        updateThemeUIRef(effectiveDark);
                    }
                }
                if (typeof syncFormFromConfigRef === 'function') {
                    syncFormFromConfigRef();
                }
                syncObserverLifecycle();
                runCleanGuarded();
            }
        }
    });
}

function createUIElement(htmlString) {
    const doc = new DOMParser().parseFromString(htmlString.trim(), 'text/html');
    return doc.body.firstElementChild;
}

let activeThemeTransition = null;
let themePersistTimer = null;
let syncPersistTimer = null;
let resetConfirmTimer = null;
let isThemeTransitionRunning = false;
let queuedThemeState = null;

function scheduleThemePersist(nextState, onPersist) {
    if (typeof onPersist !== 'function') return;
    if (themePersistTimer) clearTimeout(themePersistTimer);
    themePersistTimer = setTimeout(() => {
        themePersistTimer = null;
        onPersist(nextState);
    }, 180);
}

function scheduleConfigPersist(settings, onDone) {
    if (!storageApi) {
        if (typeof onDone === 'function') onDone();
        return;
    }
    if (syncPersistTimer) {
        clearTimeout(syncPersistTimer);
        syncPersistTimer = null;
    }
    if (typeof onDone === 'function') {
        storageApi.set(settings, onDone);
        return;
    }
    syncPersistTimer = setTimeout(() => {
        syncPersistTimer = null;
        storageApi.set(settings);
    }, 250);
}

async function toggleDarkThemeWithRipple(triggerEl, nextState, onPersist) {
    const root = document.documentElement;
    window.CONFIG.darkMode = nextState;
    syncLocalCache();
    scheduleThemePersist(nextState, onPersist);

    if (isThemeTransitionRunning) {
        queuedThemeState = nextState;
        if (activeThemeTransition) {
            try { activeThemeTransition.skipTransition(); } catch (_e) {}
            activeThemeTransition = null;
        }
        return;
    }

    isThemeTransitionRunning = true;
    let targetState = nextState;

    const applyState = (state) => {
        window.CONFIG.darkMode = state;
        syncLocalCache();
        if (!window.SF_TEMPORARILY_DISABLED) {
            if (state) {
                root.classList.add('sf-dark-mode');
                root.style.backgroundColor = '#181a1b';
                root.style.colorScheme = 'dark';
            } else {
                setAntiFlashTheme(false);
            }
            applyDarkReader(state);
            if (typeof updateThemeUIRef === 'function') {
                updateThemeUIRef(state);
            }
        }
    };

    try {
        while (targetState !== null) {
            queuedThemeState = null;
            const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const skipRipple = !document.startViewTransition || reduceMotion || window.SF_TEMPORARILY_DISABLED;

            if (skipRipple) {
                root.classList.toggle('sf-vt-dark', targetState);
                applyState(targetState);
                targetState = queuedThemeState;
                continue;
            }

            try {
                for (const anim of root.getAnimations()) anim.cancel();
            } catch (_e) {}

            const rect = triggerEl
                ? triggerEl.getBoundingClientRect()
                : { left: window.innerWidth - 60, top: 24, width: 24, height: 24 };
            const x = Math.round((rect.left + rect.width / 2) * 100) / 100;
            const y = Math.round((rect.top + rect.height / 2) * 100) / 100;
            const maxRadius = Math.ceil(
                Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
            );

            root.style.setProperty('--sf-vt-x', `${x}px`);
            root.style.setProperty('--sf-vt-y', `${y}px`);
            root.style.setProperty('--sf-vt-r', `${maxRadius}px`);
            root.classList.add('sf-vt-active');

            try {
                const wasInitialized = darkReaderInitialized;
                const transition = document.startViewTransition(async () => {
                    root.classList.toggle('sf-vt-dark', targetState);
                    applyState(targetState);
                    await waitForDarkReaderReady(targetState, wasInitialized);
                });
                activeThemeTransition = transition;
                await Promise.race([
                    transition.finished,
                    new Promise((resolve) => setTimeout(resolve, 2400))
                ]);
            } catch (_e) {
                applyState(targetState);
            } finally {
                root.classList.remove('sf-vt-active');
                activeThemeTransition = null;
            }

            targetState = queuedThemeState;
        }
    } finally {
        isThemeTransitionRunning = false;
        queuedThemeState = null;
    }
}

function createFragmentFromHTML(htmlString) {
    const tpl = document.createElement('template');
    tpl.innerHTML = htmlString.trim();
    return tpl.content;
}

function injectUI() {
    if (document.getElementById('sliit-filter-btn')) return;
    const onCoursePage = typeof isCourseViewPage === 'function' && isCourseViewPage();

    const btn = createUIElement(`
        <button id="sliit-filter-btn" type="button" title="Filter Configuration" aria-label="Open Filter Configuration">
            <span id="sf-btn-icon" style="display:flex;align-items:center;justify-content:center;">
                <svg id="sf-icon-gear" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                <svg id="sf-icon-close" style="display:none;" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </span>
        </button>
    `);
    document.body.appendChild(btn);

    if (window.SF_TEMPORARILY_DISABLED) {
        btn.classList.add('sf-hidden-paused');
    }

    const gearIcon = document.getElementById('sf-icon-gear');
    const closeIcon = document.getElementById('sf-icon-close');

    let panelHydrated = false;
    let overlay = null;
    let settingsModal = null;
    let welcomeModal = null;

    const ensurePanelHydrated = () => {
        if (panelHydrated) return;
        panelHydrated = true;

        const fragment = createFragmentFromHTML(`
            <div id="sliit-filter-overlay"></div>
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
                        <div class="sf-toggle-group">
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
                        </div>

                        <div class="sf-section-divider"></div>

                        <div class="sf-field-group">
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
                        </div>

                        <div id="sf-batch-group" class="sf-field-group">
                            <label class="sf-input-label" for="sf-type">Batch Classification</label>
                            <select id="sf-type">
                                <option value="weekday">Weekday (WD)</option>
                                <option value="weekend">Weekend (WE)</option>
                            </select>
                        </div>
                        <div id="sf-schedule-hint" class="sf-field-hint"></div>

                        <details class="sf-advanced-details">
                            <summary>Advanced Settings</summary>
                            <div class="sf-advanced-body">
                                <div class="sf-field-group">
                                    <label class="sf-input-label" for="sf-group">Batch / Group ID (Optional)</label>
                                    <input type="text" id="sf-group" placeholder="e.g., 1, Batch 2 Group 3, or 01.02">
                                </div>

                                <div class="sf-field-group">
                                    <label class="sf-input-label" for="sf-whitelist">Custom Whitelist (Comma separated)</label>
                                    <input type="text" id="sf-whitelist" placeholder="e.g., Assignment, Revision">
                                </div>

                                <div class="sf-field-group">
                                    <label class="sf-input-label" for="sf-blacklist">Custom Blacklist (Comma separated)</label>
                                    <input type="text" id="sf-blacklist" placeholder="e.g., Old Syllabus, Makeup">
                                </div>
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
            <div class="sf-modal-container" id="sliit-welcome-modal" role="dialog" aria-modal="true" aria-label="Extension Initialized">
                <div class="sf-welcome-header">
                    <svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
                    <h3>Extension Initialized</h3>
                </div>
                <p class="sf-welcome-text">The SLIIT Courseweb Cleaner is ready. Pick your campus or partner programme once to declutter your Moodle courses automatically. Click the browser toolbar icon anytime to temporarily pause or resume.</p>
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
        document.body.appendChild(fragment);

        overlay = document.getElementById('sliit-filter-overlay');
        settingsModal = document.getElementById('sliit-filter-modal');
        welcomeModal = document.getElementById('sliit-welcome-modal');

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

        updateThemeUIRef = (isDark) => {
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

        syncFormFromConfigRef = () => {
            const enabledEl = document.getElementById('sf-enabled');
            const ghostEl = document.getElementById('sf-ghost');
            const hideSubEl = document.getElementById('sf-hide-submissions');
            const groupEl = document.getElementById('sf-group');
            const whiteEl = document.getElementById('sf-whitelist');
            const blackEl = document.getElementById('sf-blacklist');
            if (enabledEl) enabledEl.checked = Boolean(window.CONFIG.enabled);
            if (ghostEl) ghostEl.checked = Boolean(window.CONFIG.ghostMode);
            if (hideSubEl) hideSubEl.checked = Boolean(window.CONFIG.hideSubmissions);
            if (campusSelect) campusSelect.value = window.CONFIG.campus || 'malabe';
            if (typeSelect) typeSelect.value = window.CONFIG.batchType || 'weekday';
            if (groupEl) groupEl.value = window.CONFIG.groupId || '';
            if (whiteEl) whiteEl.value = window.CONFIG.customWhitelist || '';
            if (blackEl) blackEl.value = window.CONFIG.customBlacklist || '';
            updateBatchClassificationUI(window.CONFIG.campus);
        };

        updateThemeUIRef(!window.SF_TEMPORARILY_DISABLED && Boolean(window.CONFIG.darkMode));
        syncFormFromConfigRef();

        const themeBtn = document.getElementById('sf-theme-toggle');
        themeBtn.onclick = () => {
            const nextState = !Boolean(window.CONFIG.darkMode);
            toggleDarkThemeWithRipple(themeBtn, nextState, (val) => {
                if (storageApi) storageApi.set({ darkMode: val });
            });
        };

        const closeBtn = document.getElementById('sf-close-panel');
        if (closeBtn) closeBtn.onclick = closeSidePanel;
        const cancelBtn = document.getElementById('sf-cancel');
        if (cancelBtn) cancelBtn.onclick = closeSidePanel;
        overlay.onclick = closeSidePanel;

        if (!window.location.pathname.includes('/login/') && !window.CONFIG.hasSeenWelcome && !window.SF_TEMPORARILY_DISABLED) {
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
            if (!onCoursePage) return;
            const campusVal = campusSelect.value;
            updateBatchClassificationUI(campusVal);
            const newType = typeSelect.value;
            const newSettings = {
                hasSeenWelcome: true,
                enabled: document.getElementById('sf-enabled').checked,
                darkMode: Boolean(window.CONFIG.darkMode),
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
            syncLocalCache();
            runCleanGuarded();
            scheduleConfigPersist(newSettings, closeAfter ? () => {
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
            } : null);
        };

        ['sf-enabled', 'sf-ghost', 'sf-hide-submissions', 'sf-campus', 'sf-type'].forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('change', () => {
                if (id === 'sf-ghost') {
                    window.CONFIG.ghostMode = el.checked;
                    syncLocalCache();
                    if (typeof syncFilterDisplayMode === 'function') syncFilterDisplayMode();
                    scheduleConfigPersist({ ghostMode: el.checked });
                    return;
                }
                persistAndApplyLive(false);
                if (id === 'sf-enabled') syncObserverLifecycle();
            });
        });

        // Inline 2-click Reset confirmation (non-blocking, no window.confirm)
        const resetBtn = document.getElementById('sf-reset');
        if (resetBtn) {
            resetBtn.onclick = () => {
                if (!onCoursePage) return;
                if (!resetBtn.classList.contains('confirming')) {
                    resetBtn.classList.add('confirming');
                    resetBtn.textContent = 'Confirm?';
                    if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
                    resetConfirmTimer = setTimeout(() => {
                        resetConfirmTimer = null;
                        resetBtn.classList.remove('confirming');
                        resetBtn.textContent = 'Reset';
                    }, 3000);
                    return;
                }
                if (resetConfirmTimer) {
                    clearTimeout(resetConfirmTimer);
                    resetConfirmTimer = null;
                }
                if (themePersistTimer) {
                    clearTimeout(themePersistTimer);
                    themePersistTimer = null;
                }
                if (syncPersistTimer) {
                    clearTimeout(syncPersistTimer);
                    syncPersistTimer = null;
                }
                try {
                    localStorage.removeItem('sf_darkMode');
                    localStorage.removeItem('sf_paused');
                    localStorage.removeItem('sf_initialized');
                    localStorage.removeItem('sf_config_cache');
                } catch (_e) {}
                setAntiFlashTheme(false);
                applyDarkReader(false);
                if (storageApi) {
                    storageApi.clear(() => location.reload());
                } else {
                    location.reload();
                }
            };
        }

        document.getElementById('sf-save').onclick = () => persistAndApplyLive(true);
    };

    const isPanelOpen = () => Boolean(settingsModal && settingsModal.classList.contains('open'));

    const openSidePanel = () => {
        ensurePanelHydrated();
        requestAnimationFrame(() => {
            settingsModal.classList.add('open');
            overlay.classList.add('open');
            btn.classList.add('open');
            btn.title = 'Close Configuration';
            if (gearIcon) gearIcon.style.display = 'none';
            if (closeIcon) closeIcon.style.display = 'block';
        });
    };

    const closeSidePanel = () => {
        if (!panelHydrated) return;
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
            syncLocalCache();
            scheduleConfigPersist({ hasSeenWelcome: true });
            runCleanGuarded();
        }
    };
    closeSidePanelRef = closeSidePanel;

    btn.onclick = () => {
        if (isPanelOpen()) closeSidePanel();
        else openSidePanel();
    };

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panelHydrated && (isPanelOpen() || welcomeModal.style.display === 'block')) {
            closeSidePanel();
        }
    });

    if (!window.location.pathname.includes('/login/') && !window.CONFIG.hasSeenWelcome && !window.SF_TEMPORARILY_DISABLED) {
        ensurePanelHydrated();
    } else if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(ensurePanelHydrated, { timeout: 1500 });
    } else {
        setTimeout(ensurePanelHydrated, 120);
    }
}

function stopCourseObserver() {
    if (observerDebounceTimer) {
        clearTimeout(observerDebounceTimer);
        observerDebounceTimer = null;
    }
    if (courseObserver) {
        courseObserver.disconnect();
        courseObserver = null;
    }
}

function startCourseObserver() {
    if (courseObserver) return;
    if (window.SF_TEMPORARILY_DISABLED || !window.CONFIG || !window.CONFIG.enabled) return;
    const target = document.querySelector('.course-content') || document.querySelector('#region-main');
    if (!target) return;

    courseObserver = new MutationObserver((mutations) => {
        if (isMutatingDOM || window.SF_TEMPORARILY_DISABLED) return;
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
            if (observerDebounceTimer) clearTimeout(observerDebounceTimer);
            observerDebounceTimer = setTimeout(() => runCleanGuarded(), 80);
        }
    });

    courseObserver.observe(target, { childList: true, subtree: true });
}

function syncObserverLifecycle() {
    if (typeof isCourseViewPage !== 'function' || !isCourseViewPage()) {
        stopCourseObserver();
        return;
    }
    if (window.SF_TEMPORARILY_DISABLED || !window.CONFIG || !window.CONFIG.enabled) {
        stopCourseObserver();
    } else {
        startCourseObserver();
    }
}

// Preserve Chrome Back/Forward Cache (bfcache): clean up observers & timers on pagehide, re-sync on pageshow
window.addEventListener('pagehide', () => {
    stopCourseObserver();
    if (preloadFallbackTimer) {
        clearTimeout(preloadFallbackTimer);
        preloadFallbackTimer = null;
    }
    if (themePersistTimer) {
        clearTimeout(themePersistTimer);
        themePersistTimer = null;
    }
    if (syncPersistTimer) {
        clearTimeout(syncPersistTimer);
        syncPersistTimer = null;
    }
    if (resetConfirmTimer) {
        clearTimeout(resetConfirmTimer);
        resetConfirmTimer = null;
    }
});

window.addEventListener('pageshow', (event) => {
    if (!event.persisted || !storageApi || !localStorageApi) return;
    storageApi.get(DEFAULT_CONFIG, (syncConfig) => {
        localStorageApi.get({ remoteRules: null, [PAUSE_KEY]: false }, (localData) => {
            window.CONFIG = { ...DEFAULT_CONFIG, ...(syncConfig || {}) };
            window.REMOTE_RULES = (localData && localData.remoteRules) || null;
            window.SF_TEMPORARILY_DISABLED = Boolean(localData && localData[PAUSE_KEY]);
            syncLocalCache();
            const effectiveDark = !window.SF_TEMPORARILY_DISABLED && Boolean(window.CONFIG.darkMode);
            setAntiFlashTheme(effectiveDark);
            applyDarkReader(effectiveDark);
            if (typeof updateThemeUIRef === 'function') updateThemeUIRef(effectiveDark);
            if (typeof syncFormFromConfigRef === 'function') syncFormFromConfigRef();
            const btn = document.getElementById('sliit-filter-btn');
            if (btn) btn.classList.toggle('sf-hidden-paused', window.SF_TEMPORARILY_DISABLED);
            syncObserverLifecycle();
            runCleanGuarded();
        });
    });
});

if (storageApi && localStorageApi) {
    storageApi.get(DEFAULT_CONFIG, (syncConfig) => {
        localStorageApi.get({ remoteRules: null, [PAUSE_KEY]: false }, (localData) => {
            window.CONFIG = { ...DEFAULT_CONFIG, ...(syncConfig || {}) };
            window.REMOTE_RULES = (localData && localData.remoteRules) || null;
            window.SF_TEMPORARILY_DISABLED = Boolean(localData && localData[PAUSE_KEY]);

            syncLocalCache();

            const effectiveDark = !window.SF_TEMPORARILY_DISABLED && Boolean(window.CONFIG.darkMode);
            setAntiFlashTheme(effectiveDark);
            applyDarkReader(effectiveDark);

            const init = () => {
                injectUI();
                tagYellowNoticeHighlights();
                if (typeof isCourseViewPage === 'function' && isCourseViewPage()) {
                    runCleanGuarded();
                    startCourseObserver();
                }
            };

            if (document.readyState === 'complete' || document.readyState === 'interactive') {
                init();
            } else {
                window.addEventListener('DOMContentLoaded', init, { once: true });
            }
        });
    });
}
