(() => {
    try {
        const isDark = localStorage.getItem('sf_darkMode') === 'true';
        const isPaused = localStorage.getItem('sf_paused') === 'true';
        if (!isPaused && isDark && document.documentElement) {
            document.documentElement.classList.add('sf-dark-mode-preload');
            document.documentElement.style.backgroundColor = '#181a1b';
            document.documentElement.style.colorScheme = 'dark';
            const clear = () => {
                if (document.documentElement) {
                    document.documentElement.classList.remove('sf-dark-mode-preload');
                }
            };
            window.addEventListener('DOMContentLoaded', clear, { once: true });
            setTimeout(clear, 1500);
        }
    } catch (_e) {}
})();
