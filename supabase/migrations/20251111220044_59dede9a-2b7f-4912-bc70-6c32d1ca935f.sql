-- Adicionar coluna formulario_id
ALTER TABLE public.documentos 
ADD COLUMN formulario_id UUID REFERENCES public.formularios(id) ON DELETE CASCADE;

-- Tornar contrato_id opcional
ALTER TABLE public.documentos 
ALTER COLUMN contrato_id DROP NOT NULL;

-- Criar índice para performance
CREATE INDEX idx_documentos_formulario_id ON public.documentos(formulario_id);

-- Atualizar RLS policies para usar formulario_id
DROP POLICY IF EXISTS "Users can insert documents for their forms" ON public.documentos;
DROP POLICY IF EXISTS "Users can view own documents, admins view all" ON public.documentos;
DROP POLICY IF EXISTS "Users can update own documents, admins update all" ON public.documentos;
DROP POLICY IF EXISTS "Users can delete own documents, admins delete all" ON public.documentos;

-- Policy INSERT: Usar formulario_id
CREATE POLICY "Users can insert documents for their forms"
ON public.documentos
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM formularios f
    WHERE f.id = documentos.formulario_id
    AND f.created_by_user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- Policy SELECT: Usar formulario_id
CREATE POLICY "Users can view own documents, admins view all"
ON public.documentos
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM formularios f
    WHERE f.id = documentos.formulario_id
    AND f.created_by_user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- Policy UPDATE: Usar formulario_id
CREATE POLICY "Users can update own documents, admins update all"
ON public.documentos
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM formularios f
    WHERE f.id = documentos.formulario_id
    AND f.created_by_user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

-- Policy DELETE: Usar formulario_id
CREATE POLICY "Users can delete own documents, admins delete all"
ON public.documentos
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM formularios f
    WHERE f.id = documentos.formulario_id
    AND f.created_by_user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);