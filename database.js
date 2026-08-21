(function () {
  const cfg = () => window.POOLMARKET_CONFIG || {};
  const demo = () => cfg().mode !== 'supabase';
  const authKey = 'poolmarket_supabase_session';

  const parse = async r => {
    const text = await r.text();
    let body = null; try { body = text ? JSON.parse(text) : null; } catch { body = text; }
    if (!r.ok) throw new Error(body?.msg || body?.message || body?.error_description || body?.error || `Error ${r.status}`);
    return body;
  };
  const sbHeaders = (session, extra={}) => ({ apikey:cfg().supabaseAnonKey, Authorization:`Bearer ${session?.access_token || cfg().supabaseAnonKey}`, 'Content-Type':'application/json', ...extra });
  const rawSession = () => { try{return JSON.parse(localStorage.getItem(authKey))||null}catch{return null} };
  const refreshAuth = async () => {
    const current=rawSession(); if(!current?.refresh_token) return null;
    const result=await parse(await fetch(`${cfg().supabaseUrl}/auth/v1/token?grant_type=refresh_token`,{method:'POST',headers:{apikey:cfg().supabaseAnonKey,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:current.refresh_token})}));
    const profiles=await fetch(`${cfg().supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(result.user.id)}&select=*`,{headers:sbHeaders(result)}).then(parse);
    const profile=profiles?.[0]; if(profile?.status && profile.status!=='active'){ localStorage.removeItem(authKey); throw new Error('La cuenta está inactiva.'); }
    const session={...result,user:{...result.user,...(profile||{})}}; localStorage.setItem(authKey,JSON.stringify(session)); return session;
  };
  const authorizedFetch = async (url, opts={}) => {
    let session=rawSession(); let response=await fetch(url,{...opts,headers:sbHeaders(session,opts.headers||{})});
    if(response.status===401 && session?.refresh_token){session=await refreshAuth();response=await fetch(url,{...opts,headers:sbHeaders(session,opts.headers||{})})}
    return response;
  };
  const rest = async (path, opts={}) => parse(await authorizedFetch(`${cfg().supabaseUrl}/rest/v1/${path}`, opts));

  const PoolDB = {
    isDemo: demo,
    modeLabel(){ return demo() ? 'Demo local' : 'Supabase'; },
    assertConfig(){ if(!demo() && (!cfg().supabaseUrl || !cfg().supabaseAnonKey)) throw new Error('Falta configurar supabaseUrl y supabaseAnonKey en config.js.'); },
    session(){ if(demo()) return window.PoolMarketDemoStore.session(); return rawSession(); },
    currentUser(){ return this.session()?.user || null; },
    async signIn(email,password){
      if(demo()) return window.PoolMarketDemoStore.signIn(email,password);
      this.assertConfig();
      const result=await parse(await fetch(`${cfg().supabaseUrl}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:cfg().supabaseAnonKey,'Content-Type':'application/json'},body:JSON.stringify({email,password})}));
      const profiles=await fetch(`${cfg().supabaseUrl}/rest/v1/profiles?id=eq.${encodeURIComponent(result.user.id)}&select=*`,{headers:sbHeaders(result)}).then(parse);
      const profile=profiles?.[0]; if(profile?.status && profile.status!=='active'){ try{await fetch(`${cfg().supabaseUrl}/auth/v1/logout`,{method:'POST',headers:sbHeaders(result)})}catch{} throw new Error('La cuenta está inactiva.'); }
      const session={...result,user:{...result.user,...(profile||{})}}; localStorage.setItem(authKey,JSON.stringify(session)); return session;
    },
    async signOut(){ if(demo()) return window.PoolMarketDemoStore.signOut(); const s=this.session(); if(s?.access_token){ try{await fetch(`${cfg().supabaseUrl}/auth/v1/logout`,{method:'POST',headers:sbHeaders(s)})}catch{} } localStorage.removeItem(authKey); },
    async registerBuyer(p){
      if(demo()) return window.PoolMarketDemoStore.registerBuyer(p);
      this.assertConfig();
      return parse(await fetch(`${cfg().supabaseUrl}/auth/v1/signup`,{method:'POST',headers:{apikey:cfg().supabaseAnonKey,'Content-Type':'application/json'},body:JSON.stringify({email:p.email,password:p.password,data:{first_name:p.first_name,last_name:p.last_name,phone:p.phone||'',role:'buyer'}})}));
    },
    async registerProvider(p){
      if(demo()) return window.PoolMarketDemoStore.registerProvider(p);
      this.assertConfig();
      const metadata={first_name:p.first_name,last_name:p.last_name,phone:p.phone||'',role:'provider',business_name:p.business_name,cuit:p.cuit,category:p.category||'',address:p.address||'',city:p.city||'',province:p.province||'',postal_code:p.postal_code||'',description:p.description||''};
      const signup=await parse(await fetch(`${cfg().supabaseUrl}/auth/v1/signup`,{method:'POST',headers:{apikey:cfg().supabaseAnonKey,'Content-Type':'application/json'},body:JSON.stringify({email:p.email,password:p.password,data:metadata})}));
      return {signup};
    },
    async listProviders(){ if(demo()) return window.PoolMarketDemoStore.listProviders(); return rest('providers?select=*&order=business_name.asc'); },
    async setProviderStatus(providerId,status,actor){ if(demo()) return window.PoolMarketDemoStore.setProviderStatus(providerId,status,actor); const session=this.session(); const res=await parse(await authorizedFetch(`${cfg().supabaseUrl}/functions/v1/admin-users`,{method:'POST',body:JSON.stringify({action:'provider_status',provider_id:providerId,status})})); return res.provider; },
    async listLots(filters={}){
      if(demo()) return window.PoolMarketDemoStore.listLots(filters);
      this.assertConfig(); let q='lots?select=*,provider:providers(id,business_name,verified,status)&order=created_at.desc';
      if(filters.status) q+=`&status=eq.${encodeURIComponent(filters.status)}`; if(filters.provider_id) q+=`&provider_id=eq.${encodeURIComponent(filters.provider_id)}`; return rest(q);
    },
    async getLot(id){ const rows=await this.listLots(); return rows.find(x=>x.id===id)||null; },
    async saveLot(payload,actor){
      if(demo()) return window.PoolMarketDemoStore.saveLot(payload,actor);
      this.assertConfig(); const copy={...payload}; const id=copy.id; delete copy.id; delete copy.provider; if(id){ delete copy.provider_id; delete copy.reserved_units; return (await rest(`lots?id=eq.${encodeURIComponent(id)}`,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(copy)}))?.[0]; }
      return (await rest('lots',{method:'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(copy)}))?.[0];
    },
    async archiveLot(id,actor){ if(demo()) return window.PoolMarketDemoStore.archiveLot(id,actor); return await rest('rpc/archive_lot',{method:'POST',body:JSON.stringify({p_lot_id:id})}); },
    async reserve(lotId,units,buyer){ if(demo()) return window.PoolMarketDemoStore.reserve(lotId,units,buyer); return await rest('rpc/create_reservation',{method:'POST',body:JSON.stringify({p_lot_id:lotId,p_units:units})}); },
    async listReservations(filters={}){
      if(demo()) return window.PoolMarketDemoStore.listReservations(filters); let q='reservations?select=*,lot:lots(*),buyer:profiles(id,first_name,last_name,email)&order=created_at.desc';
      if(filters.buyer_id) q+=`&buyer_id=eq.${encodeURIComponent(filters.buyer_id)}`; return rest(q);
    },
    async cancelReservation(id,actor){ if(demo()) return window.PoolMarketDemoStore.cancelReservation(id,actor); return await rest('rpc/cancel_reservation',{method:'POST',body:JSON.stringify({p_reservation_id:id})}); },
    async listUsers(){ if(demo()) return window.PoolMarketDemoStore.listUsers(); return rest('profiles?select=*,provider:providers(id,business_name,status)&order=created_at.desc'); },
    async saveUser(payload,actor){
      if(demo()) return window.PoolMarketDemoStore.saveUser(payload,actor);
      const session=this.session();
      const basicSelfEdit=payload.id && payload.id===session?.user?.id && payload.role===undefined && payload.email===undefined && payload.password===undefined;
      if(basicSelfEdit){
        const own={first_name:payload.first_name,last_name:payload.last_name,phone:payload.phone};
        return (await rest(`profiles?id=eq.${encodeURIComponent(payload.id)}`,{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify(own)}))?.[0];
      }
      const res=await parse(await authorizedFetch(`${cfg().supabaseUrl}/functions/v1/admin-users`,{method:'POST',body:JSON.stringify({action:payload.id?'update':'create',user:payload})})); return res.user;
    },
    async setUserStatus(userId,status,actor){
      if(demo()) return window.PoolMarketDemoStore.setUserStatus(userId,status,actor);
      const session=this.session(); const res=await parse(await authorizedFetch(`${cfg().supabaseUrl}/functions/v1/admin-users`,{method:'POST',body:JSON.stringify({action:'status',user_id:userId,status})})); return res.user;
    },
    async deleteUser(userId,actor){
      if(demo()) return window.PoolMarketDemoStore.deleteUser(userId,actor);
      const session=this.session(); const res=await parse(await authorizedFetch(`${cfg().supabaseUrl}/functions/v1/admin-users`,{method:'POST',body:JSON.stringify({action:'delete',user_id:userId})})); return res.user;
    },
    async listAudit(){ if(demo()) return window.PoolMarketDemoStore.listAudit(); return rest('audit_log?select=*,actor:profiles!audit_log_actor_id_fkey(first_name,last_name,email)&order=created_at.desc&limit=300'); },
    async dashboard(providerId=null){
      if(demo()) return window.PoolMarketDemoStore.dashboard(providerId);
      const [lots,reservations,users]=await Promise.all([this.listLots(providerId?{provider_id:providerId}:{}),this.listReservations(),this.currentUser()?.role==='admin'?this.listUsers():Promise.resolve([])]);
      const ownReservations=providerId?reservations.filter(r=>r.lot?.provider_id===providerId):reservations; return {activeLots:lots.filter(l=>l.status==='active').length,completedLots:lots.filter(l=>l.status==='completed').length,activeReservations:ownReservations.filter(r=>r.status==='active').length,revenue:0,users:users.filter(u=>u.status==='active').length};
    },
    async uploadProductImage(file,userId){
      if(!file) return ''; if(demo()) return await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});
      const ext=(file.name.split('.').pop()||'jpg').toLowerCase(); const path=`${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const session=this.session(); await parse(await authorizedFetch(`${cfg().supabaseUrl}/storage/v1/object/product-images/${path}`,{method:'POST',headers:{'Content-Type':file.type||'application/octet-stream','x-upsert':'true'},body:file}));
      return `${cfg().supabaseUrl}/storage/v1/object/public/product-images/${path}`;
    }
  };
  window.PoolDB=PoolDB;
})();
