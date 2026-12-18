const STORAGE_PREFIX = "sakkmuhely_cc_autosync_v1:";
const COOLDOWN_MS = 90_000; // Auto-sync seamlessly whenever switching tabs after 90s

export function shouldAutoSyncChessCom(handle: string, forceIfEmpty = false): boolean {
  const clean = handle.trim().toLowerCase();
  if (!clean || typeof window === "undefined") return false;
  if (forceIfEmpty) return true;
  try {
    const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}${clean}`);
    if (!raw) return true;
    const last = parseInt(raw, 10);
    if (Number.isNaN(last)) return true;
    return Date.now() - last >= COOLDOWN_MS;
  } catch {
    return true;
  }
}

export function markAutoSyncedChessCom(handle: string): void {
  const clean = handle.trim().toLowerCase();
  if (!clean || typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(`${STORAGE_PREFIX}${clean}`, String(Date.now()));
  } catch {
    // ignore storage errors
  }
}
