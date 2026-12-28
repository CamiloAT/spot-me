-- Spot Me · esquema para Neon Data API
-- Ejecuta este script en Neon Console -> SQL Editor sobre la rama que uses.
-- Requiere Managed Better Auth (Neon Auth) habilitado y la Data API activada
-- con la opción "Use Neon Auth".

-- 1. Un registro por deudor; sus movimientos viven en el JSONB `transactions`.
CREATE TABLE IF NOT EXISTS public.debtors (
  id text PRIMARY KEY,
  user_id text NOT NULL DEFAULT (auth.user_id()),
  name text NOT NULL,
  phone text NOT NULL DEFAULT '',
  note text NOT NULL DEFAULT '',
  avatar text NOT NULL DEFAULT '',
  transactions jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Índice para listar los deudores de cada usuario por fecha.
CREATE INDEX IF NOT EXISTS debtors_user_id_created_at_idx
  ON public.debtors (user_id, created_at DESC);

-- 3. Row Level Security: cada usuario autenticado solo ve y modifica sus filas.
ALTER TABLE public.debtors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS manage_own_debtors ON public.debtors;

CREATE POLICY manage_own_debtors
  ON public.debtors
  FOR ALL
  TO authenticated
  USING (auth.user_id() = user_id)
  WITH CHECK (auth.user_id() = user_id);

-- 4. Permisos para el rol `authenticated` que usa la Data API.
--    Si marcaste "Grant public schema access" al activar la Data API,
--    estos GRANT ya existen; volver a ejecutarlos es inofensivo.
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.debtors TO authenticated;
