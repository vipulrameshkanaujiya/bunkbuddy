export const APP_VERSION = '2.0.1';
export const GITHUB_RELEASES_API = 'https://api.github.com/repos/vipulrameshkanaujiya/bunkbuddy/releases/latest';
export const GITHUB_ACTIONS_URL = 'https://github.com/vipulrameshkanaujiya/bunkbuddy/actions';
export const UPDATE_CHECK_COOLDOWN_MS = 6 * 60 * 60 * 1000;
export const LAST_CHECK_STORAGE_KEY = 'bunkbuddy_last_update_check';
export const SKIPPED_VERSION_STORAGE_KEY = 'bunkbuddy_skipped_update_version';

export interface GitHubReleaseAsset {
  name?: string;
  browser_download_url?: string;
}

export interface GitHubReleasePayload {
  tag_name?: string;
  name?: string;
  body?: string;
  html_url?: string;
  draft?: boolean;
  prerelease?: boolean;
  assets?: GitHubReleaseAsset[];
}

export interface UpdateCheckResult {
  updateAvailable: boolean;
  currentVersion: string;
  latestVersion: string;
  releaseTitle: string;
  releaseNotes: string;
  downloadUrl: string;
  releasePageUrl: string;
  isApkAsset: boolean;
  skipped?: boolean;
  error?: string;
}

export function normalizeVersion(version: string): string {
  const base = String(version || '')
    .trim()
    .replace(/^v/i, '')
    .split('+')[0] ?? '';
  return base.split('-')[0] ?? '';
}

export function parseSemverParts(version: string): [number, number, number] {
  const clean = normalizeVersion(version);
  const parts = clean.split('.').map((part) => {
    const n = parseInt(part.replace(/[^\d]/g, ''), 10);
    return Number.isFinite(n) ? n : 0;
  });
  return [parts[0] || 0, parts[1] || 0, parts[2] || 0];
}

export function compareSemver(a: string, b: string): number {
  const pa = parseSemverParts(a);
  const pb = parseSemverParts(b);
  for (let i = 0; i < 3; i++) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

export function selectApkAssetUrl(release: GitHubReleasePayload): { url: string; isApkAsset: boolean } {
  const assets = Array.isArray(release?.assets) ? release.assets : [];
  const apkAsset = assets.find(
    (a) => typeof a?.browser_download_url === 'string' && /\.apk(\?|$)/i.test(a.name || a.browser_download_url)
  );
  if (apkAsset?.browser_download_url) {
    return { url: apkAsset.browser_download_url, isApkAsset: true };
  }
  return {
    url: release?.html_url || GITHUB_ACTIONS_URL,
    isApkAsset: false,
  };
}

export function isUpdateCheckThrottled(nowMs = Date.now()): boolean {
  try {
    const raw = localStorage.getItem(LAST_CHECK_STORAGE_KEY);
    if (!raw) return false;
    const last = parseInt(raw, 10);
    if (!Number.isFinite(last)) return false;
    return nowMs - last < UPDATE_CHECK_COOLDOWN_MS;
  } catch {
    return false;
  }
}

export function markUpdateChecked(nowMs = Date.now()): void {
  try {
    localStorage.setItem(LAST_CHECK_STORAGE_KEY, String(nowMs));
  } catch {
  }
}

export function getSkippedVersion(): string {
  try {
    return normalizeVersion(localStorage.getItem(SKIPPED_VERSION_STORAGE_KEY) || '');
  } catch {
    return '';
  }
}

export function skipUpdateVersion(version: string): void {
  try {
    localStorage.setItem(SKIPPED_VERSION_STORAGE_KEY, normalizeVersion(version));
  } catch {
  }
}

export function clearSkippedUpdateVersion(): void {
  try {
    localStorage.removeItem(SKIPPED_VERSION_STORAGE_KEY);
  } catch {
  }
}

export async function checkForGitHubUpdate(options: {
  manual?: boolean;
  currentVersion?: string;
  fetchImpl?: typeof fetch;
} = {}): Promise<UpdateCheckResult> {
  const manual = Boolean(options.manual);
  const currentVersion = normalizeVersion(options.currentVersion || APP_VERSION);
  const fetchFn = options.fetchImpl || fetch;

  if (!manual && isUpdateCheckThrottled()) {
    return {
      updateAvailable: false,
      currentVersion,
      latestVersion: currentVersion,
      releaseTitle: '',
      releaseNotes: '',
      downloadUrl: GITHUB_ACTIONS_URL,
      releasePageUrl: GITHUB_ACTIONS_URL,
      isApkAsset: false,
    };
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 6000) : null;

  try {
    const res = await fetchFn(GITHUB_RELEASES_API, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal: controller ? controller.signal : undefined,
    });
    markUpdateChecked();

    if (!res.ok) {
      return {
        updateAvailable: false,
        currentVersion,
        latestVersion: currentVersion,
        releaseTitle: '',
        releaseNotes: '',
        downloadUrl: GITHUB_ACTIONS_URL,
        releasePageUrl: GITHUB_ACTIONS_URL,
        isApkAsset: false,
        error: res.status === 404 ? undefined : `HTTP ${res.status}`,
      };
    }

    const release = (await res.json()) as GitHubReleasePayload;
    if (release?.draft || release?.prerelease) {
      return {
        updateAvailable: false,
        currentVersion,
        latestVersion: currentVersion,
        releaseTitle: '',
        releaseNotes: '',
        downloadUrl: GITHUB_ACTIONS_URL,
        releasePageUrl: GITHUB_ACTIONS_URL,
        isApkAsset: false,
      };
    }

    const latestVersion = normalizeVersion(release?.tag_name || release?.name || '');
    if (!latestVersion || compareSemver(latestVersion, currentVersion) <= 0) {
      return {
        updateAvailable: false,
        currentVersion,
        latestVersion: latestVersion || currentVersion,
        releaseTitle: release?.name || '',
        releaseNotes: '',
        downloadUrl: release?.html_url || GITHUB_ACTIONS_URL,
        releasePageUrl: release?.html_url || GITHUB_ACTIONS_URL,
        isApkAsset: false,
      };
    }

    const skipped = !manual && getSkippedVersion() === latestVersion;
    const asset = selectApkAssetUrl(release);
    return {
      updateAvailable: !skipped,
      currentVersion,
      latestVersion,
      releaseTitle: release?.name || `BunkBuddy v${latestVersion}`,
      releaseNotes: (release?.body || '').trim(),
      downloadUrl: asset.url,
      releasePageUrl: release?.html_url || GITHUB_ACTIONS_URL,
      isApkAsset: asset.isApkAsset,
      skipped,
    };
  } catch (err: any) {
    return {
      updateAvailable: false,
      currentVersion,
      latestVersion: currentVersion,
      releaseTitle: '',
      releaseNotes: '',
      downloadUrl: GITHUB_ACTIONS_URL,
      releasePageUrl: GITHUB_ACTIONS_URL,
      isApkAsset: false,
      error: err?.message || 'Network unavailable',
    };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}
