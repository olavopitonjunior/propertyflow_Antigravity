-- ========================================
-- ETAPA 1: Adicionar campo created_by_user_id
-- ========================================
ALTER TABLE public.formularios 
ADD COLUMN IF NOT EXISTS created_by_user_id uuid REFERENCES auth.users(id);

-- Criar índice para performance
CREATE INDEX IF NOT EXISTS idx_formularios_created_by 
ON public.formularios(created_by_user_id);

-- ========================================
-- ETAPA 2: Atualizar Políticas RLS Multi-Tenant
-- ========================================

-- DROP políticas antigas muito restritivas
DROP POLICY IF EXISTS "Admins podem criar formulários" ON public.formularios;
DROP POLICY IF EXISTS "Admins podem ver todos os formulários" ON public.formularios;
DROP POLICY IF EXISTS "Admins podem atualizar formulários" ON public.formularios;
DROP POLICY IF EXISTS "Admins podem deletar formulários" ON public.formularios;
DROP POLICY IF EXISTS "Service role pode inserir formulários" ON public.formularios;
DROP POLICY IF EXISTS "Service role pode atualizar formulários" ON public.formularios;

-- NOVAS POLÍTICAS MULTI-TENANT

-- SELECT: Usuários veem seus próprios, admins veem todos
CREATE POLICY "Users can view own forms, admins view all"
ON public.formularios
FOR SELECT
TO authenticated
USING (
  created_by_user_id = auth.uid() 
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- INSERT: Qualquer usuário autenticado pode criar (campo created_by preenchido automaticamente)
CREATE POLICY "Authenticated users can create forms"
ON public.formularios
FOR INSERT
TO authenticated
WITH CHECK (
  created_by_user_id = auth.uid()
);

-- UPDATE: Usuários editam seus próprios, admins editam todos
CREATE POLICY "Users can update own forms, admins update all"
ON public.formularios
FOR UPDATE
TO authenticated
USING (
  created_by_user_id = auth.uid() 
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- DELETE: Apenas admins podem deletar
CREATE POLICY "Only admins can delete forms"
ON public.formularios
FOR DELETE
TO authenticated
USING (
  public.has_role(auth.uid(), 'admin'::app_role)
);