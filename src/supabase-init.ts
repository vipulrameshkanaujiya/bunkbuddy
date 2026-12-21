

import { App as CapacitorApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { StatusBar, Style } from '@capacitor/status-bar';
import {
  APP_VERSION,
  checkForGitHubUpdate,
  skipUpdateVersion,
  clearSkippedUpdateVersion,
} from './services/app-updater';
import {
  supabase,
  resolveUserAccessFromDatabase,
  fetchStudentAttendanceFromDatabase,
  fetchUserProfileFromDatabase,
  upsertUserOnboardingToDatabase,
  publishAttendanceToDatabase,
  uploadAttendanceSourceFile,
  fetchPublishedSourceFilesFromDatabase,
  fetchCohortStudentsFromDatabase,
  updateStudentProfileByAdmin,
  publishScheduleToDatabase,
  fetchScheduleFromDatabase,
  publishGroupsToDatabase,
  fetchGroupsFromDatabase,
  saveUserPostingPhotoToDatabase,
  fetchUserPostingPhotoFromDatabase,
  deleteUserPostingPhotoFromDatabase,
  subscribeToCohortRealtime,
  signInWithGoogle,
  signOutUser,
  isSupabaseConfigured,
} from './lib/supabase';

function dispatchAuthSession(session: any) {
  if (!session?.user) return;
  (window as any).__pendingSupabaseSession = session;
  if (typeof (window as any).handleSupabaseAuthSession === 'function') {
    (window as any).handleSupabaseAuthSession(session);
  } else {
    window.dispatchEvent(new CustomEvent('bunkbuddy:supabase-session', { detail: session }));
  }
}

(window as any).bunkbuddySupabase = {
  supabase,
  resolveUserAccessFromDatabase,
  fetchStudentAttendanceFromDatabase,
  fetchUserProfileFromDatabase,
  upsertUserOnboardingToDatabase,
  publishAttendanceToDatabase,
  uploadAttendanceSourceFile,
  fetchPublishedSourceFilesFromDatabase,
  fetchCohortStudentsFromDatabase,
  updateStudentProfileByAdmin,
  publishScheduleToDatabase,
  fetchScheduleFromDatabase,
  publishGroupsToDatabase,
  fetchGroupsFromDatabase,
  saveUserPostingPhotoToDatabase,
  fetchUserPostingPhotoFromDatabase,
  deleteUserPostingPhotoFromDatabase,
  subscribeToCohortRealtime,
  signInWithGoogle,
  signOutUser,
  isConfigured: isSupabaseConfigured,
  dispatchAuthSession,
};

async function syncStatusBarTheme(themeMode?: string) {
  if (!(window as any).Capacitor?.isNativePlatform?.()) return;
  try {
    const attrTheme = document.documentElement.getAttribute('data-theme') || document.body.getAttribute('data-theme');
    const isDark =
      themeMode === 'dark' ||
      (themeMode !== 'light' &&
        (attrTheme === 'dark' ||
          document.documentElement.classList.contains('dark') ||
          document.body.classList.contains('dark')));
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
    await StatusBar.setBackgroundColor({ color: isDark ? '#0B0F17' : '#F5F5F7' });
  } catch (err) {
    console.warn('[Capacitor StatusBar] Failed syncing status bar:', err);
  }
}

(window as any).bunkbuddyStatusBar = {
  sync: syncStatusBarTheme,
};

if (typeof MutationObserver !== 'undefined') {
  const themeObserver = new MutationObserver(() => {
    syncStatusBarTheme();
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'class'],
  });
}

syncStatusBarTheme();
window.dispatchEvent(new CustomEvent('bunkbuddy:supabase-ready'));

if (supabase) {
  (window as any).supabase = supabase;
  console.log('[Supabase] Initialized successfully with client.');

  let lastDispatchedUserId = '';

  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session?.user) {
      lastDispatchedUserId = session.user.id;
      console.log('[Supabase Existing Session]:', session.user.email);
      dispatchAuthSession(session);
    }
  });

  supabase.auth.onAuthStateChange(async (event, session) => {
    console.log('[Supabase Auth Event]:', event, session?.user?.email);
    if (!session?.user) {
      lastDispatchedUserId = '';
      return;
    }
    const isAlreadyActiveSameUser =
      lastDispatchedUserId === session.user.id &&
      (window as any).__bbAppFlowState === 'app';
    if (isAlreadyActiveSameUser && (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
      return;
    }
    if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') {
      lastDispatchedUserId = session.user.id;
      dispatchAuthSession(session);
    }
  });

  if ((window as any).Capacitor?.isNativePlatform?.()) {
    try {
      const client = supabase;
      CapacitorApp.addListener('appUrlOpen', async ({ url }) => {
        if (!url || !url.includes('login-callback')) return;
        try {
          await Browser.close().catch(() => {});
          const parsed = new URL(url);
          const hashParams = new URLSearchParams(parsed.hash ? parsed.hash.replace(/^#/, '') : '');
          const accessToken = hashParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token');
          const code = parsed.searchParams.get('code');
          if (accessToken && refreshToken) {
            const { data } = await client.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
            if (data?.session) dispatchAuthSession(data.session);
          } else if (code) {
            const { data } = await client.auth.exchangeCodeForSession(code);
            if (data?.session) dispatchAuthSession(data.session);
          }
        } catch (err) {
          console.warn('[Capacitor Auth] Failed handling callback URL:', err);
        }
      });
    } catch (err) {
      console.warn('[Capacitor Auth] Failed registering appUrlOpen listener:', err);
    }
  }
} else {
  console.info('[Supabase] Running with database schema layer. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to connect to live Supabase.');
}

async function resolveCurrentAppVersion(): Promise<string> {
  try {
    if ((window as any).Capacitor?.isNativePlatform?.()) {
      const info = await CapacitorApp.getInfo();
      if (info?.version) return info.version;
    }
  } catch {
  }
  return APP_VERSION;
}

(window as any).bunkbuddyUpdater = {
  getCurrentVersion: resolveCurrentAppVersion,
  checkForUpdates: async (manual = false) => {
    const currentVersion = await resolveCurrentAppVersion();
    return checkForGitHubUpdate({ manual, currentVersion });
  },
  skipVersion: skipUpdateVersion,
  clearSkippedVersion: clearSkippedUpdateVersion,
  openExternalUrl: async (url: string) => {
    try {
      if ((window as any).Capacitor?.isNativePlatform?.()) {
        await Browser.open({ url });
        return;
      }
    } catch {
    }
    window.open(url, '_blank', 'noopener');
  },
};
