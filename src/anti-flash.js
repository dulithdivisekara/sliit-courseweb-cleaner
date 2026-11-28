(() => {
    try {
        const isDark = localStorage.getItem('sf_darkMode') === 'true';
        const isPaused = localStorage.getItem('sf_paused') === 'true';
        if (!isPaused && isDark && document.documentElement) {
            document.documentElement.classList.add('sf-dark-mode', 'sf-dark-mode-preload');
            document.documentElement.style.backgroundColor = '#181a1b';
            document.documentElement.style.colorScheme = 'dark';
            setTimeout(() => {
                if (document.documentElement) {
                    document.documentElement.classList.remove('sf-dark-mode-preload');
                }
            }, 2500);
        }
    } catch (_e) {}
})();
