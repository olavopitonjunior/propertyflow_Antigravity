-- Drop políticas antigas restritivas
DROP POLICY IF EXISTS "Admins podem ver documentos" ON public.documentos;
DROP POLICY IF EXISTS "Admins podem gerenciar documentos" ON public.documentos;

-- Usuários autenticados podem inserir documentos para seus próprios formulários
CREATE POLICY "Users can insert documents for their forms"
ON public.documentos
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM formularios f
    WHERE f.contrato_id = documentos.contrato_id
    AND f.created_by_user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- Usuários veem seus documentos, admins veem todos
CREATE POLICY "Users can view own documents, admins view all"
ON public.documentos
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM formularios f
    WHERE f.contrato_id = documentos.contrato_id
    AND f.created_by_user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- Usuários podem atualizar seus documentos, admins podem atualizar todos
CREATE POLICY "Users can update own documents, admins update all"
ON public.documentos
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM formularios f
    WHERE f.contrato_id = documentos.contrato_id
    AND f.created_by_user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- Usuários podem deletar seus documentos, admins podem deletar todos
CREATE POLICY "Users can delete own documents, admins delete all"
ON public.documentos
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM formularios f
    WHERE f.contrato_id = documentos.contrato_id
    AND f.created_by_user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);