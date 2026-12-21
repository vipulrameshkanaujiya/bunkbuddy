import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  compareSemver,
  selectApkAssetUrl,
  checkForGitHubUpdate,
  skipUpdateVersion,
  clearSkippedUpdateVersion,
  GITHUB_ACTIONS_URL,
} from '../../src/services/app-updater';

describe('app-updater', () => {
  beforeEach(() => {
    const store: Record<string, string> = {};
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => (k in store ? store[k] : null),
      setItem: (k: string, v: string) => {
        store[k] = String(v);
      },
      removeItem: (k: string) => {
        delete store[k];
      },
    });
    clearSkippedUpdateVersion();
  });

  it('compares semantic versions accurately', () => {
    expect(compareSemver('v2.0.2', '2.0.1')).toBe(1);
    expect(compareSemver('2.1.0', '2.0.9')).toBe(1);
    expect(compareSemver('v2.0.1', '2.0.1')).toBe(0);
    expect(compareSemver('2.0.0', '2.0.1')).toBe(-1);
  });

  it('prefers apk asset over other release assets and falls back to html_url', () => {
    const withApk = selectApkAssetUrl({
      html_url: 'https://github.com/vipulrameshkanaujiya/bunkbuddy/releases/tag/v2.0.2',
      assets: [
        { name: 'app-release.aab', browser_download_url: 'https://example.com/app.aab' },
        { name: 'BunkBuddy-v2.0.2.apk', browser_download_url: 'https://example.com/BunkBuddy.apk' },
      ],
    });
    expect(withApk).toEqual({ url: 'https://example.com/BunkBuddy.apk', isApkAsset: true });

    const withoutApk = selectApkAssetUrl({
      html_url: 'https://github.com/vipulrameshkanaujiya/bunkbuddy/releases/tag/v2.0.2',
      assets: [],
    });
    expect(withoutApk).toEqual({
      url: 'https://github.com/vipulrameshkanaujiya/bunkbuddy/releases/tag/v2.0.2',
      isApkAsset: false,
    });

    const empty = selectApkAssetUrl({});
    expect(empty).toEqual({ url: GITHUB_ACTIONS_URL, isApkAsset: false });
  });

  it('detects newer GitHub release and respects skipped versions on auto checks', async () => {
    const mockFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          tag_name: 'v2.0.2',
          name: 'BunkBuddy v2.0.2',
          body: '- Fixed Android downloads\n- Added glassy UI',
          html_url: 'https://github.com/vipulrameshkanaujiya/bunkbuddy/releases/tag/v2.0.2',
          assets: [
            {
              name: 'BunkBuddy-v2.0.2.apk',
              browser_download_url: 'https://github.com/vipulrameshkanaujiya/bunkbuddy/releases/download/v2.0.2/BunkBuddy.apk',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    ) as unknown as typeof fetch;

    const first = await checkForGitHubUpdate({ manual: true, currentVersion: '2.0.1', fetchImpl: mockFetch });
    expect(first.updateAvailable).toBe(true);
    expect(first.latestVersion).toBe('2.0.2');
    expect(first.isApkAsset).toBe(true);

    skipUpdateVersion('2.0.2');
    localStorage.removeItem('bunkbuddy_last_update_check');

    const autoAfterSkip = await checkForGitHubUpdate({ manual: false, currentVersion: '2.0.1', fetchImpl: mockFetch });
    expect(autoAfterSkip.updateAvailable).toBe(false);
    expect(autoAfterSkip.skipped).toBe(true);

    const manualAfterSkip = await checkForGitHubUpdate({ manual: true, currentVersion: '2.0.1', fetchImpl: mockFetch });
    expect(manualAfterSkip.updateAvailable).toBe(true);
  });
});
