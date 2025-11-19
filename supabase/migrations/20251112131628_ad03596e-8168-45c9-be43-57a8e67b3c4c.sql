-- Atualizar RLS Policies da tabela documentos para aceitar formulários antigos sem created_by_user_id

-- DROP das policies existentes
DROP POLICY IF EXISTS "Users can insert documents for their forms" ON public.documentos;
DROP POLICY IF EXISTS "Users can view own documents, admins view all" ON public.documentos;
DROP POLICY IF EXISTS "Users can update own documents, admins update all" ON public.documentos;
DROP POLICY IF EXISTS "Users can delete own documents, admins delete all" ON public.documentos;

-- INSERT Policy: Permite inserir documentos se:
-- 1. O formulário foi criado pelo usuário atual (created_by_user_id = auth.uid())
-- 2. OU o formulário não tem user_id associado (created_by_user_id IS NULL) - retrocompatibilidade
-- 3. OU o usuário é admin
CREATE POLICY "Users can insert documents for their forms"
ON public.documentos
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM formularios f
    WHERE f.id = documentos.formulario_id
    AND (
      f.created_by_user_id = auth.uid()
      OR f.created_by_user_id IS NULL
    )
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- SELECT Policy: Permite visualizar documentos com mesma lógica
CREATE POLICY "Users can view own documents, admins view all"
ON public.documentos
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM formularios f
    WHERE f.id = documentos.formulario_id
    AND (
      f.created_by_user_id = auth.uid()
      OR f.created_by_user_id IS NULL
    )
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- UPDATE Policy: Permite atualizar documentos com mesma lógica
CREATE POLICY "Users can update own documents, admins update all"
ON public.documentos
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM formularios f
    WHERE f.id = documentos.formulario_id
    AND (
      f.created_by_user_id = auth.uid()
      OR f.created_by_user_id IS NULL
    )
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- DELETE Policy: Permite deletar documentos com mesma lógica
CREATE POLICY "Users can delete own documents, admins delete all"
ON public.documentos
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM formularios f
    WHERE f.id = documentos.formulario_id
    AND (
      f.created_by_user_id = auth.uid()
      OR f.created_by_user_id IS NULL
    )
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);