// Best effort: unsupported or denied wake locks must never interrupt the app.
export function keepScreenAwake(
    doc: Pick<Document, 'visibilityState' | 'addEventListener' | 'removeEventListener'> = document,
    page: Pick<Window, 'addEventListener' | 'removeEventListener'> = window,
    wake: WakeLock | undefined = navigator.wakeLock,
) {
    if (!wake) return () => {};
    let stopped = false, suspended = false, pending = false;
    let lock: WakeLockSentinel | undefined;
    const visible = () => !stopped && !suspended && doc.visibilityState === 'visible';
    const release = () => {
        const previous = lock;
        lock = undefined;
        if (previous) void previous.release().catch(() => {});
    };
    const request = async () => {
        if (!visible() || pending || (lock && !lock.released)) return;
        pending = true;
        try {
            const acquired = await wake.request('screen');
            if (!visible()) { void acquired.release().catch(() => {}); return; }
            lock = acquired;
            acquired.addEventListener('release', () => {
                if (lock === acquired) lock = undefined;
            }, {once: true});
        } catch { /* Battery policy, permissions and unsupported contexts are nonfatal. */ }
        finally { pending = false; }
    };
    const visibility = () => { if (visible()) void request(); else release(); };
    const hide = () => { suspended = true; release(); };
    const show = () => { suspended = false; void request(); };
    doc.addEventListener('visibilitychange', visibility);
    // A normal tap can retry a browser-denied or system-released lock.
    doc.addEventListener('pointerdown', request, {passive: true});
    page.addEventListener('pagehide', hide);
    page.addEventListener('pageshow', show);
    void request();
    return () => {
        stopped = true;
        doc.removeEventListener('visibilitychange', visibility);
        doc.removeEventListener('pointerdown', request);
        page.removeEventListener('pagehide', hide);
        page.removeEventListener('pageshow', show);
        release();
    };
}
