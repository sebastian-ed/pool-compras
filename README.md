# PoolMarket — versión profesional

Esta versión mantiene el concepto de compra colectiva del prototipo original, pero reorganiza la solución para que pueda evolucionar a producto real.

## Qué incluye

- Marketplace responsive y sin estética neón.
- Diseño visual sobrio, basado en tipografía de sistema y componentes convencionales.
- Modo demo completo con `localStorage`.
- Roles: comprador, proveedor y administrador.
- Gestión de usuarios: alta, edición, desactivación, reactivación y eliminación/anonimización.
- Historial de auditoría.
- CRUD de lotes.
- Reservas transaccionales en la versión Supabase mediante RPC, evitando sobreventa por concurrencia.
- Panel administrativo con tablas de altura limitada, encabezados sticky y scroll horizontal interno.
- Subida de imágenes a Supabase Storage en producción.
- SQL con RLS.
- Edge Function para operaciones administrativas de Supabase Auth.

## Demo

Abrir `index.html` o servir la carpeta con cualquier servidor estático.

Usuarios demo:

- `admin@poolmarket.demo` / `Demo1234!`
- `proveedor@poolmarket.demo` / `Demo1234!`
- `comprador@poolmarket.demo` / `Demo1234!`

Los cambios de demo se guardan en el navegador. El botón "Restablecer datos demo" vuelve al estado inicial.

## Activar Supabase

1. Crear un proyecto en Supabase.
2. Ejecutar `supabase/schema.sql` desde SQL Editor.
3. Crear un usuario por signup y convertirlo en primer administrador:
   ```sql
   update public.profiles set role='admin' where email='tu-email@dominio.com';
   ```
4. Desplegar `supabase/functions/admin-users/index.ts` como Edge Function `admin-users`.
5. Mantener la verificación JWT habilitada para la función.
6. Editar `config.js`:
   ```js
   window.POOLMARKET_CONFIG = {
     mode: 'supabase',
     supabaseUrl: 'https://TU-PROYECTO.supabase.co',
     supabaseAnonKey: 'TU_ANON_KEY',
     currency: 'ARS',
     locale: 'es-AR'
   };
   ```
7. Publicar el contenido en GitHub Pages, Netlify, Vercel o hosting estático equivalente.

## Seguridad

- Nunca colocar la `service_role` en `config.js`, HTML o JavaScript público.
- La `service_role` se usa únicamente dentro de la Edge Function.
- Las tablas productivas tienen RLS.
- La baja normal de un usuario debería ser "desactivar". La opción "eliminar" anonimiza el perfil y usa soft-delete de Supabase Auth para preservar trazabilidad.

## Pendiente para operación comercial real

Esta entrega no incluye un PSP. El registro de reserva funciona, pero la autorización/captura real de dinero debe integrarse con el proveedor de pagos elegido. Tampoco se simulan como reales emails, WhatsApp o push; requieren proveedor y consentimiento.
