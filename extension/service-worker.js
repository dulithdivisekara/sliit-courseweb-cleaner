const extApi = typeof browser !== 'undefined' ? browser : chrome;

const RULES_URL = 'https://raw.githubusercontent.com/dulithdivisekara/sliit-courseweb-cleaner/main/rules.json';
const PAUSE_KEY = 'temporarilyDisabled';

async function updateActionBadge(isPaused) {
    try {
        if (isPaused) {
            await extApi.action.setBadgeText({ text: 'OFF' });
            await extApi.action.setBadgeBackgroundColor({ color: '#64748b' });
            if (typeof extApi.action.setBadgeTextColor === 'function') {
                await extApi.action.setBadgeTextColor({ color: '#ffffff' });
            }
            await extApi.action.setTitle({
                title: 'SLIIT Courseweb Cleaner (Paused - Click to resume)'
            });
        } else {
            await extApi.action.setBadgeText({ text: '' });
            await extApi.action.setTitle({
                title: 'SLIIT Courseweb Cleaner (Active - Click to pause)'
            });
        }
    } catch (err) {
        console.warn('[Courseweb Cleaner] Failed to update action badge:', err);
    }
}

async function syncBadgeFromStorage() {
    try {
        const data = await extApi.storage.local.get({ [PAUSE_KEY]: false });
        await updateActionBadge(Boolean(data[PAUSE_KEY]));
    } catch (err) {
        console.warn('[Courseweb Cleaner] Failed to read pause state:', err);
    }
}

function isValidRemoteRules(rules) {
    if (!rules || typeof rules !== 'object' || Array.isArray(rules)) return false;
    if (rules.campuses !== undefined && !Array.isArray(rules.campuses)) return false;
    if (rules.ignoreKeywords !== undefined && !Array.isArray(rules.ignoreKeywords)) return false;
    if (rules.malabeBlockRegexes !== undefined && !Array.isArray(rules.malabeBlockRegexes)) return false;
    return true;
}

async function fetchAndSaveRules() {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    try {
        const response = await fetch(RULES_URL, { cache: 'no-cache', signal: controller.signal });
        if (!response.ok) {
            console.info(`[Courseweb Cleaner] Remote rules unavailable (HTTP ${response.status}). Using built-in rules.`);
            return;
        }

        const rules = await response.json();
        if (!isValidRemoteRules(rules)) {
            console.warn('[Courseweb Cleaner] Ignored invalid remote rules payload.');
            return;
        }

        await extApi.storage.local.set({ remoteRules: rules });
        console.info('[Courseweb Cleaner] Synced latest community rules.');
    } catch (_error) {
        console.info('[Courseweb Cleaner] Offline or network error. Using built-in rules.');
    } finally {
        clearTimeout(timeoutId);
    }
}

// 1-Click Toolbar Action: Toggle temporary disable / re-enable
extApi.action.onClicked.addListener(async () => {
    try {
        const data = await extApi.storage.local.get({ [PAUSE_KEY]: false });
        const nextPaused = !Boolean(data[PAUSE_KEY]);
        await extApi.storage.local.set({ [PAUSE_KEY]: nextPaused });
        await updateActionBadge(nextPaused);
    } catch (err) {
        console.warn('[Courseweb Cleaner] Failed to toggle pause state:', err);
    }
});

// Keep badge synced if pause state changes from elsewhere
extApi.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local' && changes[PAUSE_KEY]) {
        updateActionBadge(Boolean(changes[PAUSE_KEY].newValue));
    }
});

extApi.runtime.onInstalled.addListener(async () => {
    fetchAndSaveRules();
    syncBadgeFromStorage();
    try {
        const existing = await extApi.alarms.get('fetchRulesAlarm');
        if (!existing) {
            extApi.alarms.create('fetchRulesAlarm', { periodInMinutes: 1440 });
        }
    } catch (_err) {
        extApi.alarms.create('fetchRulesAlarm', { periodInMinutes: 1440 });
    }
});

// Automatically resume when the browser starts fresh (temporary pause semantics)
extApi.runtime.onStartup.addListener(async () => {
    try {
        await extApi.storage.local.set({ [PAUSE_KEY]: false });
    } catch (_err) {}
    await updateActionBadge(false);
});

extApi.alarms.onAlarm.addListener((alarm) => {
    if (alarm && alarm.name === 'fetchRulesAlarm') {
        fetchAndSaveRules();
    }
});
