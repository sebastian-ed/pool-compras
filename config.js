window.POOLMARKET_CONFIG = {
  // "demo" funciona 100% con localStorage. Cambiar a "supabase" al configurar producción.
  mode: localStorage.getItem('poolmarket_mode') || 'demo',
  supabaseUrl: 'https://jrixsidqsghhtuiiysnn.supabase.co',
  supabaseAnonKey: 'sb_publishable_A-Cazds4p8_b6e7rrToR8A_i28HTSlh',
  currency: 'ARS',
  locale: 'es-AR',
  demoPassword: 'Demo1234!'
};
