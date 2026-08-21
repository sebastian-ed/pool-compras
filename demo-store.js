(function () {
  const KEY = 'poolmarket_demo_v3';
  const SESSION = 'poolmarket_demo_session';

  const now = () => new Date().toISOString();
  const id = (prefix) => `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-5)}`;

  const seed = () => ({
    users: [
      { id:'usr_admin', email:'admin@poolmarket.demo', first_name:'Sofía', last_name:'Rivas', phone:'+54 11 5555-0101', role:'admin', status:'active', provider_id:null, created_at:'2026-06-03T12:00:00.000Z', updated_at:'2026-08-10T14:20:00.000Z' },
      { id:'usr_provider', email:'proveedor@poolmarket.demo', first_name:'Juan', last_name:'García', phone:'+54 11 5555-0102', role:'provider', status:'active', provider_id:'prv_abc', created_at:'2026-06-12T12:00:00.000Z', updated_at:'2026-08-09T10:00:00.000Z' },
      { id:'usr_buyer', email:'comprador@poolmarket.demo', first_name:'Martina', last_name:'López', phone:'+54 11 5555-0103', role:'buyer', status:'active', provider_id:null, created_at:'2026-07-01T15:00:00.000Z', updated_at:'2026-08-11T09:30:00.000Z' },
      { id:'usr_buyer2', email:'lucas@poolmarket.demo', first_name:'Lucas', last_name:'Pérez', phone:'+54 11 5555-0112', role:'buyer', status:'active', provider_id:null, created_at:'2026-07-20T11:15:00.000Z', updated_at:'2026-07-20T11:15:00.000Z' },
      { id:'usr_buyer3', email:'ana@poolmarket.demo', first_name:'Ana', last_name:'Fernández', phone:'+54 11 5555-0120', role:'buyer', status:'inactive', provider_id:null, created_at:'2026-07-23T14:00:00.000Z', updated_at:'2026-08-14T13:00:00.000Z' }
    ],
    providers: [
      { id:'prv_abc', business_name:'Distribuidora ABC S.A.', cuit:'30-71234567-8', category:'Consumo masivo', address:'Av. San Martín 1234', city:'San Martín', province:'Buenos Aires', postal_code:'1650', phone:'+54 11 4567-8901', description:'Distribución mayorista de productos de consumo masivo.', status:'approved', verified:true, created_at:'2026-06-12T12:00:00.000Z' },
      { id:'prv_norte', business_name:'Mayorista Norte', cuit:'30-70987654-2', category:'Alimentos y bebidas', address:'Colectora Panamericana 2450', city:'Don Torcuato', province:'Buenos Aires', postal_code:'1611', phone:'+54 11 4727-1130', description:'Distribuidor regional de alimentos y bebidas.', status:'approved', verified:true, created_at:'2026-06-20T12:00:00.000Z' }
    ],
    lots: [
      { id:'lot_1', provider_id:'prv_abc', name:'Shampoo profesional 400 ml', category:'Cuidado personal', brand:'Línea Pro', description:'Caja cerrada de 100 unidades. Producto nuevo, trazabilidad de lote y retiro coordinado.', total_units:100, reserved_units:64, unit_price:3150, min_activation_percent:100, ends_at:'2026-08-19T18:30:00-03:00', status:'active', pickup_address:'Av. San Martín 1234, San Martín', image_url:'', created_at:'2026-08-15T12:00:00.000Z' },
      { id:'lot_2', provider_id:'prv_norte', name:'Aceite de oliva extra virgen 500 ml', category:'Alimentos', brand:'Cosecha Sur', description:'Botella de vidrio 500 ml. Lote mayorista de 80 unidades con retiro en depósito.', total_units:80, reserved_units:51, unit_price:7240, min_activation_percent:100, ends_at:'2026-08-20T16:00:00-03:00', status:'active', pickup_address:'Colectora Panamericana 2450, Don Torcuato', image_url:'', created_at:'2026-08-14T09:00:00.000Z' },
      { id:'lot_3', provider_id:'prv_abc', name:'Detergente concentrado 1 L', category:'Limpieza', brand:'ProClean', description:'Lote de 60 unidades. Concentrado de alto rendimiento para uso doméstico y profesional.', total_units:60, reserved_units:48, unit_price:1890, min_activation_percent:90, ends_at:'2026-08-18T23:15:00-03:00', status:'active', pickup_address:'Av. San Martín 1234, San Martín', image_url:'', created_at:'2026-08-16T10:00:00.000Z' },
      { id:'lot_4', provider_id:'prv_abc', name:'Lámpara LED 9W E27', category:'Hogar', brand:'Lumina', description:'Lote por 200 unidades. Luz neutra, garantía comercial y empaque individual.', total_units:200, reserved_units:200, unit_price:980, min_activation_percent:100, ends_at:'2026-08-17T18:00:00-03:00', status:'completed', pickup_address:'Av. San Martín 1234, San Martín', image_url:'', created_at:'2026-08-11T11:00:00.000Z' },
      { id:'lot_5', provider_id:'prv_norte', name:'Café en grano 1 kg', category:'Alimentos', brand:'Origen 35', description:'Blend arábica, bolsa con válvula. Lote de 40 unidades.', total_units:40, reserved_units:17, unit_price:13800, min_activation_percent:100, ends_at:'2026-08-22T12:00:00-03:00', status:'active', pickup_address:'Colectora Panamericana 2450, Don Torcuato', image_url:'', created_at:'2026-08-17T08:30:00.000Z' }
    ],
    reservations: [
      { id:'res_1', lot_id:'lot_1', buyer_id:'usr_buyer', units:10, unit_price:3150, total_amount:31500, status:'active', created_at:'2026-08-16T14:30:00.000Z' },
      { id:'res_2', lot_id:'lot_2', buyer_id:'usr_buyer', units:4, unit_price:7240, total_amount:28960, status:'active', created_at:'2026-08-17T10:05:00.000Z' },
      { id:'res_3', lot_id:'lot_3', buyer_id:'usr_buyer2', units:12, unit_price:1890, total_amount:22680, status:'active', created_at:'2026-08-18T00:15:00.000Z' },
      { id:'res_4', lot_id:'lot_4', buyer_id:'usr_buyer', units:20, unit_price:980, total_amount:19600, status:'completed', created_at:'2026-08-15T13:20:00.000Z' }
    ],
    sales: [
      { id:'sale_1', lot_id:'lot_4', provider_id:'prv_abc', gross_amount:196000, platform_fee:19600, net_amount:176400, status:'paid', closed_at:'2026-08-17T18:05:00.000Z' },
      { id:'sale_2', lot_id:'lot_old_1', provider_id:'prv_abc', gross_amount:420000, platform_fee:42000, net_amount:378000, status:'paid', closed_at:'2026-07-28T17:00:00.000Z' }
    ],
    audit: [
      { id:'aud_1', actor_id:'usr_admin', entity:'user', entity_id:'usr_buyer3', action:'deactivate', summary:'Usuario Ana Fernández desactivado', created_at:'2026-08-14T13:00:00.000Z' },
      { id:'aud_2', actor_id:'usr_provider', entity:'lot', entity_id:'lot_3', action:'create', summary:'Lote “Detergente concentrado 1 L” publicado', created_at:'2026-08-16T10:00:00.000Z' },
      { id:'aud_3', actor_id:'usr_buyer', entity:'reservation', entity_id:'res_2', action:'create', summary:'Reserva de 4 unidades en “Aceite de oliva extra virgen 500 ml”', created_at:'2026-08-17T10:05:00.000Z' }
    ]
  });

  const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || seed(); }
    catch { return seed(); }
  };
  const write = data => localStorage.setItem(KEY, JSON.stringify(data));
  const ensure = () => { if (!localStorage.getItem(KEY)) write(seed()); };
  ensure();

  const log = (data, actor_id, entity, entity_id, action, summary) => {
    data.audit.unshift({ id:id('aud'), actor_id, entity, entity_id, action, summary, created_at:now() });
    data.audit = data.audit.slice(0, 500);
  };

  const DemoStore = {
    reset() { localStorage.removeItem(KEY); localStorage.removeItem(SESSION); ensure(); },
    session() { try { return JSON.parse(localStorage.getItem(SESSION)) || null; } catch { return null; } },
    signOut() { localStorage.removeItem(SESSION); },
    signIn(email, password) {
      const data = read();
      const user = data.users.find(u => u.email.toLowerCase() === String(email).toLowerCase());
      if (!user || password !== (window.POOLMARKET_CONFIG?.demoPassword || 'Demo1234!')) throw new Error('Email o contraseña incorrectos.');
      if (user.status !== 'active') throw new Error('La cuenta está inactiva.');
      const session = { user: {...user}, access_token:'demo-token', mode:'demo' };
      localStorage.setItem(SESSION, JSON.stringify(session));
      return session;
    },
    registerBuyer(payload) {
      const data = read();
      if (data.users.some(u => u.email.toLowerCase() === payload.email.toLowerCase())) throw new Error('Ya existe un usuario con ese email.');
      const user = { id:id('usr'), first_name:payload.first_name, last_name:payload.last_name, email:payload.email, phone:payload.phone || '', role:'buyer', status:'active', provider_id:null, created_at:now(), updated_at:now() };
      data.users.push(user); log(data, user.id, 'user', user.id, 'create', `Cuenta de ${user.first_name} ${user.last_name} creada`); write(data);
      const session = { user:{...user}, access_token:'demo-token', mode:'demo' }; localStorage.setItem(SESSION, JSON.stringify(session));
      return session;
    },
    registerProvider(payload) {
      const data = read();
      if (data.users.some(u => u.email.toLowerCase() === payload.email.toLowerCase())) throw new Error('Ya existe un usuario con ese email.');
      const provider = { id:id('prv'), business_name:payload.business_name, cuit:payload.cuit, category:payload.category || '', address:payload.address || '', city:payload.city || '', province:payload.province || '', postal_code:payload.postal_code || '', phone:payload.phone || '', description:payload.description || '', status:'pending', verified:false, created_at:now() };
      const user = { id:id('usr'), first_name:payload.first_name, last_name:payload.last_name, email:payload.email, phone:payload.phone || '', role:'provider', status:'active', provider_id:provider.id, created_at:now(), updated_at:now() };
      data.providers.push(provider); data.users.push(user); log(data, user.id, 'provider', provider.id, 'create', `Solicitud de proveedor “${provider.business_name}” creada`); write(data);
      return { provider, user };
    },
    listProviders() { return read().providers.map(p=>({...p})); },
    listLots(filters={}) {
      const data = read();
      let rows = data.lots.map(l => ({...l, provider:data.providers.find(p => p.id === l.provider_id)}));
      if (filters.status) rows = rows.filter(l => l.status === filters.status);
      if (filters.provider_id) rows = rows.filter(l => l.provider_id === filters.provider_id);
      return rows;
    },
    getLot(lotId) { return this.listLots().find(l => l.id === lotId) || null; },
    saveLot(payload, actor) {
      const data = read();
      if (payload.id) {
        const idx = data.lots.findIndex(l => l.id === payload.id); if (idx < 0) throw new Error('Lote no encontrado.');
        const updated = {...data.lots[idx], ...payload, updated_at:now()}; data.lots[idx] = updated;
        log(data, actor?.id || null, 'lot', updated.id, 'update', `Lote “${updated.name}” actualizado`); write(data); return updated;
      }
      const lot = { id:id('lot'), reserved_units:0, status:'active', image_url:'', created_at:now(), ...payload };
      data.lots.unshift(lot); log(data, actor?.id || null, 'lot', lot.id, 'create', `Lote “${lot.name}” publicado`); write(data); return lot;
    },
    archiveLot(lotId, actor) {
      const data = read(); const lot = data.lots.find(l => l.id === lotId); if (!lot) throw new Error('Lote no encontrado.');
      lot.status = 'archived'; lot.updated_at = now(); log(data, actor?.id || null, 'lot', lot.id, 'archive', `Lote “${lot.name}” archivado`); write(data); return lot;
    },
    reserve(lotId, units, buyer) {
      const data = read(); const lot = data.lots.find(l => l.id === lotId); if (!lot || lot.status !== 'active') throw new Error('El lote no está disponible.');
      const available = lot.total_units - lot.reserved_units; if (units < 1 || units > available) throw new Error('Cantidad inválida para la disponibilidad actual.');
      const reservation = { id:id('res'), lot_id:lot.id, buyer_id:buyer.id, units, unit_price:lot.unit_price, total_amount:units*lot.unit_price, status:'active', created_at:now() };
      data.reservations.unshift(reservation); lot.reserved_units += units;
      const pct = (lot.reserved_units / lot.total_units) * 100; if (pct >= lot.min_activation_percent) lot.status = pct >= 100 ? 'completed' : lot.status;
      log(data, buyer.id, 'reservation', reservation.id, 'create', `Reserva de ${units} unidad${units===1?'':'es'} en “${lot.name}”`); write(data); return reservation;
    },
    listReservations(filters={}) {
      const data = read(); let rows = data.reservations.map(r => ({...r, lot:data.lots.find(l=>l.id===r.lot_id), buyer:data.users.find(u=>u.id===r.buyer_id)}));
      if (filters.buyer_id) rows = rows.filter(r=>r.buyer_id===filters.buyer_id);
      if (filters.provider_id) rows = rows.filter(r=>r.lot?.provider_id===filters.provider_id);
      return rows;
    },
    cancelReservation(resId, actor) {
      const data = read(); const res = data.reservations.find(r=>r.id===resId); if (!res || res.status!=='active') throw new Error('Reserva no disponible para cancelar.');
      res.status='cancelled'; res.cancelled_at=now(); const lot=data.lots.find(l=>l.id===res.lot_id); if(lot && lot.status==='active') lot.reserved_units=Math.max(0,lot.reserved_units-res.units);
      log(data, actor?.id || null,'reservation',res.id,'cancel',`Reserva ${res.id} cancelada`); write(data); return res;
    },
    listUsers() { const data=read(); return data.users.map(u=>({...u, provider:data.providers.find(p=>p.id===u.provider_id)||null})); },
    setProviderStatus(providerId,status,actor) { const data=read(); const p=data.providers.find(x=>x.id===providerId); if(!p) throw new Error('Proveedor no encontrado.'); p.status=status; p.verified=status==='approved'; p.updated_at=now(); log(data,actor?.id||null,'provider',p.id,'update',`Proveedor “${p.business_name}” ${status}`); write(data); return p; },
    saveUser(payload, actor) {
      const data=read();
      if (payload.id) {
        const i=data.users.findIndex(u=>u.id===payload.id); if(i<0) throw new Error('Usuario no encontrado.');
        data.users[i]={...data.users[i],...payload,updated_at:now()}; log(data,actor?.id||null,'user',payload.id,'update',`Usuario ${data.users[i].first_name} ${data.users[i].last_name} actualizado`); write(data); return data.users[i];
      }
      if(data.users.some(u=>u.email.toLowerCase()===payload.email.toLowerCase())) throw new Error('Ya existe un usuario con ese email.');
      const user={id:id('usr'),status:'active',provider_id:null,created_at:now(),updated_at:now(),...payload}; data.users.push(user); log(data,actor?.id||null,'user',user.id,'create',`Usuario ${user.first_name} ${user.last_name} creado`); write(data); return user;
    },
    setUserStatus(userId,status,actor) {
      const data=read(); const user=data.users.find(u=>u.id===userId); if(!user) throw new Error('Usuario no encontrado.'); user.status=status; user.updated_at=now();
      log(data,actor?.id||null,'user',user.id,status==='active'?'reactivate':'deactivate',`Usuario ${user.first_name} ${user.last_name} ${status==='active'?'reactivado':'desactivado'}`); write(data); return user;
    },
    deleteUser(userId,actor) {
      const data=read(); const user=data.users.find(u=>u.id===userId); if(!user) throw new Error('Usuario no encontrado.');
      user.status='deleted'; user.email=`deleted+${user.id}@invalid.local`; user.phone=''; user.first_name='Usuario'; user.last_name='eliminado'; user.updated_at=now();
      log(data,actor?.id||null,'user',user.id,'delete','Usuario eliminado y datos personales anonimizados'); write(data); return user;
    },
    listAudit() {
      const data=read(); return data.audit.map(a=>({...a, actor:data.users.find(u=>u.id===a.actor_id)||null}));
    },
    dashboard(providerId=null) {
      const data=read(); const lots=providerId?data.lots.filter(l=>l.provider_id===providerId):data.lots; const ids=new Set(lots.map(l=>l.id));
      const reservations=data.reservations.filter(r=>ids.has(r.lot_id)); const sales=data.sales.filter(s=>!providerId||s.provider_id===providerId);
      return { activeLots:lots.filter(l=>l.status==='active').length, completedLots:lots.filter(l=>l.status==='completed').length, activeReservations:reservations.filter(r=>r.status==='active').length, revenue:sales.reduce((s,x)=>s+x.net_amount,0), users:data.users.filter(u=>u.status==='active').length };
    }
  };

  window.PoolMarketDemoStore = DemoStore;
})();
