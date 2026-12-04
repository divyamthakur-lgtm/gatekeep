// GATEKEEP — Optional Email Login & Cross-Device Cloud Sync (Supabase)
(function (global) {
  let client = null;
  let currentUser = null;
  let authChangeCb = null;

  function isConfigured() {
    const cfg = global.GATEKEEP_SUPABASE_CONFIG;
    return Boolean(cfg && cfg.url && cfg.anonKey && global.supabase && global.supabase.createClient);
  }

  function init(onAuthChange) {
    authChangeCb = onAuthChange;
    if (!isConfigured()) return false;

    const cfg = global.GATEKEEP_SUPABASE_CONFIG;
    client = global.supabase.createClient(cfg.url, cfg.anonKey);

    client.auth.getSession().then(({ data }) => {
      currentUser = data?.session?.user || null;
      if (authChangeCb) authChangeCb(currentUser);
    });

    client.auth.onAuthStateChange((_event, session) => {
      currentUser = session?.user || null;
      if (authChangeCb) authChangeCb(currentUser);
    });

    return true;
  }

  async function signUp(email, password) {
    if (!client) return { error: 'Cloud sync is not configured yet.' };
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) return { error: error.message };
    // If email confirmation is enabled in Supabase, session may be null until verified
    if (!data.session) {
      return { needsConfirmation: true };
    }
    return { user: data.user };
  }

  async function signIn(email, password) {
    if (!client) return { error: 'Cloud sync is not configured yet.' };
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
    return { user: data.user };
  }

  async function signOut() {
    if (!client) return;
    await client.auth.signOut();
    currentUser = null;
  }

  async function pullProgress() {
    if (!client || !currentUser) return null;
    const { data, error } = await client
      .from('player_progress')
      .select('stats, daily_date, daily_state')
      .eq('user_id', currentUser.id)
      .maybeSingle();

    if (error) {
      console.warn('GATEKEEP cloud pull error:', error.message);
      return null;
    }
    return data || null;
  }

  async function pushProgress(stats, dailyDate, dailyState) {
    if (!client || !currentUser) return;
    const payload = {
      user_id: currentUser.id,
      stats: stats || {},
      daily_date: dailyDate || null,
      daily_state: dailyState || null,
      updated_at: new Date().toISOString()
    };
    const { error } = await client
      .from('player_progress')
      .upsert(payload, { onConflict: 'user_id' });

    if (error) {
      console.warn('GATEKEEP cloud push error:', error.message);
    }
  }

  global.GATEKEEP_AUTH = {
    isConfigured,
    init,
    getUser: () => currentUser,
    signUp,
    signIn,
    signOut,
    pullProgress,
    pushProgress
  };
})(window);
