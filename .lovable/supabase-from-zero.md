# Crear un Supabase Nuevo Desde Cero

Esta guia toma como base este repositorio. El objetivo es levantar un proyecto nuevo de Supabase con el mismo schema, storage, policies y edge functions.

## 0. Lo que ya existe en el repo

- Migraciones: `supabase/migrations/` contiene 76 archivos SQL.
- Edge Functions:
  - `extract-po-data`
  - `extract-product-specs`
  - `invite-user`
  - `sync-sap-inventory`
- Config actual: `supabase/config.toml`.
- Cliente frontend: `src/integrations/supabase/client.ts`.
- Tipos del schema: `src/integrations/supabase/types.ts`.

## 1. Instalar herramientas

Necesitas:

```bash
node --version
npm --version
supabase --version
```

Si `supabase` no existe:

```bash
npm install -g supabase
```

Luego inicia sesion:

```bash
supabase login
```

## 2. Crear el proyecto nuevo en Supabase

En el dashboard de Supabase:

1. Crea un proyecto nuevo.
2. Guarda estos datos:
   - Project ref
   - Project URL
   - anon/public key
   - service_role key
   - database password

No compartas la `service_role key` en el frontend ni la subas al repo.

## 3. Conectar este repo al proyecto nuevo

Desde la raiz del repo:

```bash
supabase link --project-ref TU_PROJECT_REF
```

Esto asocia la carpeta `supabase/` con tu proyecto nuevo.

El archivo actual `supabase/config.toml` trae este project id viejo:

```toml
project_id = "heevwrvyglhhydyinkol"
```

Despues de `supabase link`, confirma que el proyecto linkeado sea el nuevo.

## 4. Aplicar migraciones

Para crear todas las tablas, tipos, funciones SQL, triggers, RLS policies y buckets definidos en el repo:

```bash
supabase db push
```

Si Supabase pregunta si quieres aplicar las migraciones pendientes, acepta.

Si falla una migracion, no sigas deployando functions todavia. Primero hay que corregir el SQL o revisar si el proyecto ya tenia objetos creados manualmente.

## 5. Inventario de schema que se va a crear

Tablas principales:

- `access_profiles`
- `customer_locations`
- `destiny_families`
- `destiny_week_status`
- `destiny_weekly_assignments`
- `destiny_weekly_capacity`
- `dp_contacts`
- `dropdown_options`
- `engineering_proposals`
- `facility_closures`
- `inventory_pallets`
- `load_billing_validations`
- `load_comments`
- `load_destination_dates`
- `load_pallets`
- `ncr_submissions`
- `order_change_requests`
- `pc_versions`
- `po_comments`
- `po_status_history`
- `product_request_assignments`
- `product_request_contacts`
- `product_requests`
- `products`
- `profile_permissions`
- `profiles`
- `production_capacity`
- `purchase_orders`
- `release_requests`
- `rfq_item_volumes`
- `rfq_items`
- `rfqs`
- `sap_inventory`
- `shipped_pallets`
- `shipping_loads`
- `structure_layer_options`
- `team_members`
- `transit_updates`
- `user_roles`

Tipos enum:

- `app_role`
- `change_request_status`
- `change_request_type`
- `customer_location`
- `engineering_review_status`
- `inventory_status`
- `load_status`
- `ncr_priority`
- `ncr_status`
- `pc_version_status`
- `product_line`
- `product_request_status`
- `release_status`
- `rfq_item_status`
- `rfq_product_type`
- `rfq_status`
- `rfq_volume_status`
- `team_role`
- `thickness_unit`

Funciones SQL relevantes:

- `has_role`
- `update_updated_at_column`
- `handle_new_user`
- `log_po_status_change`
- `set_proposal_version_number`
- `is_internal_user`
- `update_profile_verification`

## 6. Buckets de Storage

Las migraciones crean estos buckets:

- `ncr-attachments` publico
- `print-cards` publico
- `release-documents` publico
- `product-request-files` publico
- `rfq-files` privado

Despues de `supabase db push`, valida en Dashboard > Storage que existan. Si alguno no aparece, hay que revisar la migracion correspondiente.

## 7. Configurar secrets de Edge Functions

Las functions leen estas variables:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `LOVABLE_API_KEY` solo si vas a usar las functions de IA actuales

Importante:

- `SUPABASE_URL`, `SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` son nombres reservados por Supabase.
- En Edge Functions desplegadas, Supabase los provee automaticamente.
- No los configures con `supabase secrets set`; el CLI los va a rechazar con `Env name cannot start with SUPABASE_`.

Si vas a conservar las functions de IA actuales, solo agrega:

```bash
supabase secrets set LOVABLE_API_KEY="tu_lovable_api_key"
```

Si NO vas a usar Lovable, no necesitas configurar ningun secret adicional para estas functions.

Puedes verificar los secrets custom con:

```bash
supabase secrets list
```

Notas:

- `extract-po-data` y `extract-product-specs` mandan archivos al endpoint `https://ai.gateway.lovable.dev/v1/chat/completions`.
- Si no quieres depender de Lovable AI Gateway, estas dos functions deben cambiarse a otro proveedor antes del deploy.
- `invite-user` requiere `SUPABASE_SERVICE_ROLE_KEY` porque usa Supabase Auth Admin.

### Si ya no quieres usar Lovable

Tienes 3 rutas:

1. No deployar las functions de IA por ahora:

```bash
supabase functions deploy invite-user
supabase functions deploy sync-sap-inventory
```

Con esto no necesitas `LOVABLE_API_KEY`, pero estas pantallas quedaran sin extraccion automatica:

- `src/pages/CreateOrder.tsx` usa `extract-po-data`
- `src/components/shipping/ReleaseValidationDialog.tsx` usa `extract-po-data`
- `src/components/product-requests/TechSpecUploader.tsx` usa `extract-product-specs`

2. Reemplazar Lovable por otro proveedor de IA:

- Cambiar `supabase/functions/extract-po-data/index.ts`
- Cambiar `supabase/functions/extract-product-specs/index.ts`
- Reemplazar `LOVABLE_API_KEY` por el secreto del proveedor elegido.

3. Quitar completamente la extraccion automatica:

- Remover o deshabilitar los botones/flujos que llaman `extract-po-data`.
- Remover o deshabilitar `TechSpecUploader` si depende de `extract-product-specs`.
- Mantener carga manual de datos.

## 8. Deployar Edge Functions

Si NO vas a usar Lovable todavia, deploya solo:

```bash
supabase functions deploy invite-user
supabase functions deploy sync-sap-inventory
```

Si SI vas a conservar las functions de IA actuales, deploya todas:

```bash
supabase functions deploy extract-po-data
supabase functions deploy extract-product-specs
supabase functions deploy invite-user
supabase functions deploy sync-sap-inventory
```

El `config.toml` actual tiene:

```toml
[functions.extract-po-data]
verify_jwt = false

[functions.extract-product-specs]
verify_jwt = false

[functions.invite-user]
verify_jwt = false

[functions.sync-sap-inventory]
verify_jwt = false
```

Riesgo:

- `invite-user` valida internamente el token y exige admin.
- `extract-po-data`, `extract-product-specs` y `sync-sap-inventory` no tienen validacion fuerte propia. Si quedan con `verify_jwt = false`, cualquiera con la URL podria intentar usarlas.

Recomendacion:

- Cambiar `verify_jwt = true` para functions que no deban ser publicas.
- Si una function necesita ser publica, agregar validacion interna o rate limiting.

## 9. Configurar variables del frontend

Crea o actualiza `.env.local`:

```bash
VITE_SUPABASE_URL=https://TU_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=tu_anon_key
```

El frontend lee esas variables en:

```ts
src/integrations/supabase/client.ts
```

No uses la service role key en variables `VITE_`.

## 10. Generar tipos de Supabase

Despues de aplicar migraciones al proyecto nuevo:

```bash
supabase gen types typescript --linked > src/integrations/supabase/types.ts
```

Luego revisa cambios:

```bash
git diff -- src/integrations/supabase/types.ts
```

## 11. Crear el primer usuario admin

El proyecto depende de `profiles` y `user_roles`.

Ruta recomendada:

1. Registra un usuario desde la app o desde Supabase Auth.
2. Confirma que se creo su fila en `profiles`.
3. En SQL Editor, asigna rol admin:

```sql
insert into public.user_roles (user_id, role)
values ('USER_ID_DEL_USUARIO', 'admin')
on conflict (user_id, role) do nothing;
```

Para obtener el `USER_ID_DEL_USUARIO`:

```sql
select id, email from auth.users order by created_at desc;
```

## 12. Datos iniciales recomendados

Las migraciones crean estructura, pero no necesariamente todos los catalogos operativos.

Revisa y llena desde la app o SQL:

- `dropdown_options`
- `production_capacity`
- `dp_contacts`
- `customer_locations`
- `team_members`
- `access_profiles`
- `profile_permissions`
- `destiny_families`
- `destiny_weekly_capacity`
- `facility_closures`

## 13. Integraciones externas que debes revisar

El frontend usa endpoints internos hardcodeados:

- `http://172.16.10.31/api/Printcard`
- `http://172.16.10.31/api/Printcard/ficha`
- `http://172.16.10.31/api/PurchaseOrder`
- `http://172.16.10.31/api/CatOrden/open-with-orden`
- `http://172.16.10.31/api/CatOrden/closed-with-orden`
- `http://172.16.10.31/api/OrderSummary`
- `http://172.16.10.31/api/Sync/orders`
- `http://172.16.10.31/api/Sync/inventory`
- `http://172.16.10.31/api/DestinyDatos`
- `http://172.16.10.31/api/vwStockDestiny`

Si el nuevo proyecto correra fuera de esa red, estos endpoints fallaran. Lo ideal es moverlos a variables de entorno o proxy/edge functions.

## 14. Prueba de humo

Despues de migraciones, functions y `.env.local`:

```bash
npm install
npm run dev
```

Abre la app y valida:

1. Login/signup.
2. Creacion de `profiles`.
3. Rol admin en `user_roles`.
4. Listado de productos.
5. Carga de archivos a Storage.
6. Invitar usuario desde Users.
7. Crear orden.
8. Crear NCR.
9. Crear RFQ.
10. Probar pantallas que llaman endpoints `172.16.10.31` solo si estas dentro de la red correcta.

## 15. Checklist rapido

- [ ] Crear proyecto nuevo en Supabase.
- [ ] Instalar/login Supabase CLI.
- [ ] Ejecutar `supabase link --project-ref TU_PROJECT_REF`.
- [ ] Ejecutar `supabase db push`.
- [ ] Validar tablas, RLS y buckets.
- [ ] Configurar secrets.
- [ ] Deployar edge functions.
- [ ] Crear `.env.local`.
- [ ] Generar tipos.
- [ ] Crear primer usuario admin.
- [ ] Cargar catalogos iniciales.
- [ ] Correr app local.
- [ ] Validar flujos principales.

## 16. Orden recomendado de trabajo

1. Levantar Supabase vacio y aplicar migraciones.
2. Resolver cualquier error de migracion.
3. Crear admin inicial.
4. Deployar functions.
5. Configurar frontend.
6. Cargar catalogos.
7. Probar app.
8. Endurecer seguridad de functions.
9. Parametrizar endpoints `172.16.10.31` si el proyecto va a moverse de ambiente.
