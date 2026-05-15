# Bioflex Connect Portal

Portal React/Vite para operaciones de Quality Connect con Supabase como backend.

## Desarrollo local

```bash
npm install
npm run dev
```

Variables esperadas:

```bash
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_SUPABASE_PROJECT_ID=
```

## Supabase

El schema vive en `supabase/migrations/` y las Edge Functions activas en `supabase/functions/`.

Para un proyecto nuevo, sigue la guia de Supabase incluida en las notas del repo.
