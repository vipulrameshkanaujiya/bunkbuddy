

import {
  supabase,
  resolveUserAccessFromDatabase,
  fetchStudentAttendanceFromDatabase,
  fetchUserProfileFromDatabase,
  upsertUserOnboardingToDatabase,
  publishAttendanceToDatabase,
  fetchCohortStudentsFromDatabase,
  updateStudentProfileByAdmin,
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
  fetchCohortStudentsFromDatabase,
  updateStudentProfileByAdmin,
  signInWithGoogle,
  signOutUser,
  isConfigured: isSupabaseConfigured,
  dispatchAuthSession,
};

if (supabase) {
  (window as any).supabase = supabase;
  console.log('[Supabase] Initialized successfully with client.');

  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session?.user) {
      console.log('[Supabase Existing Session]:', session.user.email);
      dispatchAuthSession(session);
    }
  });

  supabase.auth.onAuthStateChange(async (event, session) => {
    console.log('[Supabase Auth Event]:', event, session?.user?.email);
    if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION')) {
      dispatchAuthSession(session);
    }
  });
} else {
  console.info('[Supabase] Running with database schema layer. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to connect to live Supabase.');
}
