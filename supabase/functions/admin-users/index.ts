import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceRole = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const authHeader = req.headers.get('Authorization') || ''
    if (!authHeader.startsWith('Bearer ')) return json({ error: 'Unauthorized' }, 401)

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { data: callerData, error: callerError } = await callerClient.auth.getUser()
    if (callerError || !callerData.user) return json({ error: 'Unauthorized' }, 401)

    const admin = createClient(supabaseUrl, serviceRole, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    const { data: callerProfile } = await admin.from('profiles').select('id,role,status').eq('id', callerData.user.id).single()
    if (!callerProfile || callerProfile.role !== 'admin' || callerProfile.status !== 'active') return json({ error: 'Forbidden' }, 403)

    const body = await req.json()
    const action = body.action

    if (action === 'create') {
      const u = body.user || {}
      if (!u.email || !u.password || !u.first_name || !u.last_name) return json({ error: 'Missing required fields' }, 400)
      const role = ['buyer','provider','admin'].includes(u.role) ? u.role : 'buyer'
      const { data, error } = await admin.auth.admin.createUser({
        email: u.email,
        password: u.password,
        email_confirm: true,
        user_metadata: { first_name: u.first_name, last_name: u.last_name, phone: u.phone || '', role },
      })
      if (error) throw error
      await admin.from('profiles').update({ first_name:u.first_name,last_name:u.last_name,phone:u.phone||'',role,status:'active',provider_id: role==='provider' ? (u.provider_id || null) : null }).eq('id', data.user.id)
      await audit(admin, callerData.user.id, 'user', data.user.id, 'create', `Usuario ${u.first_name} ${u.last_name} creado por administrador`)
      const { data: profile } = await admin.from('profiles').select('*').eq('id', data.user.id).single()
      return json({ user: profile })
    }

    if (action === 'update') {
      const u = body.user || {}
      if (!u.id) return json({ error: 'Missing user id' }, 400)
      const allowed: Record<string, unknown> = {}
      for (const key of ['first_name','last_name','phone','role','provider_id']) if (u[key] !== undefined) allowed[key] = u[key]
      if (u.role && u.role !== 'provider') allowed.provider_id = null
      if (u.email || u.password) {
        const authPatch: Record<string, unknown> = {}
        if (u.email) authPatch.email = u.email
        if (u.password) authPatch.password = u.password
        if (u.email) authPatch.email_confirm = true
        const { error: authError } = await admin.auth.admin.updateUserById(u.id, authPatch)
        if (authError) throw authError
        if (u.email) allowed.email = u.email
      }
      const { data, error } = await admin.from('profiles').update(allowed).eq('id', u.id).select('*').single()
      if (error) throw error
      await audit(admin, callerData.user.id, 'user', u.id, 'update', `Usuario ${data.first_name} ${data.last_name} actualizado por administrador`)
      return json({ user: data })
    }

    if (action === 'status') {
      const userId = body.user_id
      const status = body.status === 'active' ? 'active' : 'inactive'
      if (!userId || userId === callerData.user.id) return json({ error: 'Invalid target user' }, 400)
      const { data, error } = await admin.from('profiles').update({ status }).eq('id', userId).select('*').single()
      if (error) throw error
      await audit(admin, callerData.user.id, 'user', userId, status === 'active' ? 'reactivate' : 'deactivate', `Usuario ${status === 'active' ? 'reactivado' : 'desactivado'}`)
      return json({ user: data })
    }

    if (action === 'provider_status') {
      const providerId = body.provider_id
      const status = ['approved','rejected','inactive','pending'].includes(body.status) ? body.status : 'pending'
      if (!providerId) return json({ error: 'Missing provider id' }, 400)
      const { data, error } = await admin.from('providers').update({ status, verified: status === 'approved' }).eq('id', providerId).select('*').single()
      if (error) throw error
      await audit(admin, callerData.user.id, 'provider', providerId, 'update', `Proveedor ${data.business_name} actualizado a ${status}`)
      return json({ provider: data })
    }

    if (action === 'delete') {
      const userId = body.user_id
      if (!userId || userId === callerData.user.id) return json({ error: 'Invalid target user' }, 400)
      const anonymizedEmail = `deleted+${userId}@invalid.local`
      const { data: profile, error: profileError } = await admin.from('profiles').update({
        first_name:'Usuario', last_name:'eliminado', phone:'', email:anonymizedEmail, status:'deleted', provider_id:null,
      }).eq('id', userId).select('*').single()
      if (profileError) throw profileError
      await audit(admin, callerData.user.id, 'user', userId, 'delete', 'Usuario eliminado y perfil anonimizado')
      const { error: deleteError } = await admin.auth.admin.deleteUser(userId, true)
      if (deleteError) throw deleteError
      return json({ user: profile })
    }

    return json({ error: 'Unsupported action' }, 400)
  } catch (error) {
    console.error(error)
    return json({ error: error instanceof Error ? error.message : 'Unexpected error' }, 400)
  }
})

async function audit(client: any, actorId: string, entity: string, entityId: string, action: string, summary: string) {
  await client.from('audit_log').insert({ actor_id:actorId, entity, entity_id:entityId, action, summary })
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' },
  })
}
