/**
 * BunkBuddy 2.0 — Supabase Client Initializer
 * Automatically connects to Supabase if environment variables are provided.
 */

import { supabase, resolveUserAccessFromDatabase, signInWithGoogle, signOutUser, isSupabaseConfigured } from './lib/supabase';

// Expose onto window for browser runtime and index.html integration
(window as any).bunkbuddySupabase = {
  supabase,
  resolveUserAccessFromDatabase,
  signInWithGoogle,
  signOutUser,
  isConfigured: isSupabaseConfigured,
};

if (supabase) {
  (window as any).supabase = supabase;
  console.log('[Supabase] Initialized successfully with client.');

  // Listen for OAuth redirect callbacks
  supabase.auth.onAuthStateChange(async (event, session) => {
    console.log('[Supabase Auth Event]:', event, session?.user?.email);
    if (session?.user && typeof (window as any).handleSupabaseAuthSession === 'function') {
      (window as any).handleSupabaseAuthSession(session);
    }
  });
} else {
  console.info('[Supabase] Running with database schema layer. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to connect to live Supabase.');
}
