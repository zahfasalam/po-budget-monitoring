/* Isi dua nilai ini dari Supabase: Project Settings -> API.
   - url      : "Project URL"
   - anonKey  : "anon public" key (aman ditaruh di sini; akses dijaga oleh login + RLS)
   JANGAN pernah memasukkan "service_role" key ke file ini.
   Selama masih berisi GANTI_..., aplikasi berjalan seperti biasa (data di browser). */
window.SUPABASE_CONFIG = {
  url: "GANTI_DENGAN_PROJECT_URL",
  anonKey: "GANTI_DENGAN_ANON_PUBLIC_KEY"
};
