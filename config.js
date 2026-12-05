// Public client config for the Supabase project.
//
// supabaseKey is the publishable (anon) key. It is meant to ship in the
// browser, and it is already public because this repository and the GitHub
// Pages site are public. Row Level Security is what actually protects data.
//
// Never put the service_role (secret) key in this file or anywhere in the
// repository. That key bypasses RLS and would let anyone who clones the repo
// read or change every row.
window.APP_CONFIG = {
  supabaseUrl: "https://wyqputhekjhqzqhjpdwn.supabase.co",
  supabaseKey: "sb_publishable_ZgLl_7FQwEaQEdsuoupEQw_Eq1fmgir",
};
