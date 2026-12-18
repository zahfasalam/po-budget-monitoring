/* Adapter Supabase: meniru antarmuka database/penyimpanan yang dipakai index.html,
   jadi sisa aplikasi tidak perlu diubah. Menyediakan login email + password. */
(function () {
  const cfg = window.SUPABASE_CONFIG || {};
  const ok = !!(cfg.url && cfg.anonKey && !/GANTI/i.test(cfg.url + cfg.anonKey) && window.supabase);
  window.SB_ENABLED = ok;
  if (!ok) return;

  const sb = window.supabase.createClient(cfg.url, cfg.anonKey, { auth: { persistSession: true, autoRefreshToken: true } });
  const BUCKET = 'po-files';
  const split = p => { const i = p.indexOf('/'); return [p.slice(0, i), p.slice(i + 1)]; };
  const toDocs = rows => rows.map(r => ({ id: r.id, exists: true, data: () => r.data }));

  /* ---------- database (koleksi: pos, docs, divisions, meta, files) ---------- */
  function watch(load) {
    let t = 0;
    const run = () => { clearTimeout(t); t = setTimeout(load, 250); };
    load();
    const ch = sb.channel('rt-' + Math.random().toString(36).slice(2))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'records' }, run)
      .subscribe();
    const onVis = () => { if (!document.hidden) run(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { sb.removeChannel(ch); document.removeEventListener('visibilitychange', onVis); };
  }

  const db = {
    collection(c) {
      return {
        onSnapshot(okCb, errCb) {
          return watch(async () => {
            const { data, error } = await sb.from('records').select('id,data').eq('collection', c);
            if (error) return errCb(error);
            okCb({ docs: toDocs(data), metadata: { fromCache: false } });
          });
        }
      };
    },
    doc(path) {
      const [c, id] = split(path);
      return {
        async set(obj) {
          const { error } = await sb.from('records').upsert({ collection: c, id, data: obj, updated_at: new Date().toISOString() });
          if (error) throw error;
        },
        async delete() {
          const { error } = await sb.from('records').delete().eq('collection', c).eq('id', id);
          if (error) throw error;
        },
        async get() {
          const { data, error } = await sb.from('records').select('data').eq('collection', c).eq('id', id).maybeSingle();
          if (error) throw error;
          return { exists: !!data, data: () => (data ? data.data : undefined) };
        },
        onSnapshot(okCb, errCb) {
          return watch(async () => {
            const { data, error } = await sb.from('records').select('data').eq('collection', c).eq('id', id).maybeSingle();
            if (error) return errCb(error);
            okCb({ exists: !!data, data: () => (data ? data.data : undefined), metadata: { fromCache: false } });
          });
        }
      };
    }
  };

  /* ---------- penyimpanan file (Supabase Storage, bucket privat "po-files") ---------- */
  const assets = {
    async upload(file) {
      const id = (crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(36).slice(2));
      const { error } = await sb.storage.from(BUCKET).upload(id, file, { contentType: file.type || undefined, upsert: false });
      if (error) throw error;
      return { id };
    },
    async delete(id) {
      const { error } = await sb.storage.from(BUCKET).remove([id]);
      if (error) throw error;
    },
    async blob(id) {
      const { data, error } = await sb.storage.from(BUCKET).download(id);
      if (error) throw error;
      return data;
    }
  };

  /* ---------- login ---------- */
  const css = `#sbLogin{position:fixed;inset:0;z-index:100;display:grid;place-items:center;padding:16px;background:#0f2747}
#sbLogin form{width:min(380px,100%);background:#fff;color:#13203a;border-radius:16px;padding:28px;box-shadow:0 20px 60px #0006;font-family:inherit}
#sbLogin h2{margin:0 0 4px;font-size:20px}#sbLogin p{margin:0 0 18px;color:#5d6b80;font-size:14px}
#sbLogin label{display:block;font-size:13px;font-weight:600;margin:12px 0 6px}
#sbLogin input{width:100%;height:44px;padding:0 12px;border:1px solid #d5dce8;border-radius:10px;font:inherit;background:#fff;color:#13203a}
#sbLogin button{width:100%;height:46px;margin-top:18px;border:0;border-radius:10px;background:#0f2747;color:#fff;font:inherit;font-weight:700;cursor:pointer}
#sbLogin button:disabled{opacity:.6;cursor:wait}#sbLogin .err{color:#b42318;font-size:13px;margin-top:12px;min-height:18px}`;

  function showLogin() {
    return new Promise(resolve => {
      const st = document.createElement('style'); st.textContent = css; document.head.append(st);
      const w = document.createElement('div'); w.id = 'sbLogin';
      w.innerHTML = `<form><h2>PO Management &amp; Budget</h2><p>Masuk untuk melihat dan mengisi data bersama.</p>
        <label for="sbE">Email</label><input id="sbE" type="email" autocomplete="username" required>
        <label for="sbP">Password</label><input id="sbP" type="password" autocomplete="current-password" required>
        <button type="submit">Masuk</button><div class="err" role="alert"></div></form>`;
      document.body.append(w);
      const f = w.querySelector('form'), err = w.querySelector('.err'), b = w.querySelector('button');
      f.onsubmit = async e => {
        e.preventDefault(); b.disabled = true; err.textContent = '';
        const { error } = await sb.auth.signInWithPassword({ email: f.sbE.value.trim(), password: f.sbP.value });
        b.disabled = false;
        if (error) { err.textContent = /invalid/i.test(error.message) ? 'Email atau password salah.' : error.message; return; }
        w.remove(); st.remove(); resolve();
      };
      w.querySelector('input').focus();
    });
  }

  function addLogout(email) {
    const side = document.getElementById('sbMode');
    if (!side || document.getElementById('sbOut')) return;
    const d = document.createElement('div');
    d.id = 'sbOut';
    d.style.cssText = 'font-size:12.5px;color:#a9b9d1;padding:10px 8px 0;display:flex;justify-content:space-between;gap:8px;align-items:center';
    d.innerHTML = '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span><button type="button" style="background:none;border:1px solid #ffffff33;color:#fff;border-radius:8px;padding:4px 10px;cursor:pointer;font:inherit">Keluar</button>';
    d.firstChild.textContent = email || '';
    d.lastChild.onclick = async () => { await sb.auth.signOut(); location.reload(); };
    side.after(d);
  }

  window.SBX = {
    async start() {
      let { data: { session } } = await sb.auth.getSession();
      if (!session) { await showLogin(); ({ data: { session } } = await sb.auth.getSession()); }
      addLogout(session && session.user && session.user.email);
      sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') location.reload(); });
      return { db, assets };
    }
  };
})();
