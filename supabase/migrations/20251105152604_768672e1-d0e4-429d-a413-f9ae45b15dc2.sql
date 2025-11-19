-- ============================================
-- FASE 1: REMOVER POLÍTICAS PERMISSIVAS
-- ============================================

-- Remover todas as políticas "Permitir tudo" que expõem dados publicamente
DROP POLICY IF EXISTS "Permitir tudo em corretores" ON public.corretores;
DROP POLICY IF EXISTS "Permitir tudo em contratos" ON public.contratos;
DROP POLICY IF EXISTS "Permitir tudo em imoveis" ON public.imoveis;
DROP POLICY IF EXISTS "Permitir tudo em pessoas" ON public.pessoas;
DROP POLICY IF EXISTS "Permitir tudo em pagamentos" ON public.pagamentos;
DROP POLICY IF EXISTS "Permitir tudo em documentos" ON public.documentos;
DROP POLICY IF EXISTS "Permitir acesso público aos formulários" ON public.formularios;
DROP POLICY IF EXISTS "Permitir tudo em imoveis_vendedores" ON public.imoveis_vendedores;

-- ============================================
-- FASE 2: CRIAR POLÍTICAS RLS SEGURAS
-- ============================================

-- TABELA: formularios
-- Admins autenticados podem ver tudo
CREATE POLICY "Admins podem ver todos os formulários"
ON public.formularios FOR SELECT
TO authenticated
USING (auth.role() = 'authenticated');

-- Admins autenticados podem atualizar tudo
CREATE POLICY "Admins podem atualizar formulários"
ON public.formularios FOR UPDATE
TO authenticated
USING (auth.role() = 'authenticated');

-- Admins autenticados podem deletar
CREATE POLICY "Admins podem deletar formulários"
ON public.formularios FOR DELETE
TO authenticated
USING (auth.role() = 'authenticated');

-- Permitir INSERT para service role (usado pela edge function save-progress)
CREATE POLICY "Service role pode inserir formulários"
ON public.formularios FOR INSERT
TO service_role
WITH CHECK (true);

-- Service role pode atualizar formulários
CREATE POLICY "Service role pode atualizar formulários"
ON public.formularios FOR UPDATE
TO service_role
USING (true);

-- TABELA: corretores
CREATE POLICY "Admins podem ver corretores"
ON public.corretores FOR SELECT
TO authenticated
USING (auth.role() = 'authenticated');

CREATE POLICY "Service role pode gerenciar corretores"
ON public.corretores FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- TABELA: contratos
CREATE POLICY "Admins podem ver contratos"
ON public.contratos FOR SELECT
TO authenticated
USING (auth.role() = 'authenticated');

CREATE POLICY "Admins podem gerenciar contratos"
ON public.contratos FOR ALL
TO authenticated
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- TABELA: imoveis
CREATE POLICY "Admins podem ver imoveis"
ON public.imoveis FOR SELECT
TO authenticated
USING (auth.role() = 'authenticated');

CREATE POLICY "Admins podem gerenciar imoveis"
ON public.imoveis FOR ALL
TO authenticated
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- TABELA: pessoas
CREATE POLICY "Admins podem ver pessoas"
ON public.pessoas FOR SELECT
TO authenticated
USING (auth.role() = 'authenticated');

CREATE POLICY "Admins podem gerenciar pessoas"
ON public.pessoas FOR ALL
TO authenticated
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- TABELA: pagamentos
CREATE POLICY "Admins podem ver pagamentos"
ON public.pagamentos FOR SELECT
TO authenticated
USING (auth.role() = 'authenticated');

CREATE POLICY "Admins podem gerenciar pagamentos"
ON public.pagamentos FOR ALL
TO authenticated
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- TABELA: documentos
CREATE POLICY "Admins podem ver documentos"
ON public.documentos FOR SELECT
TO authenticated
USING (auth.role() = 'authenticated');

CREATE POLICY "Admins podem gerenciar documentos"
ON public.documentos FOR ALL
TO authenticated
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- TABELA: imoveis_vendedores
CREATE POLICY "Admins podem ver imoveis_vendedores"
ON public.imoveis_vendedores FOR SELECT
TO authenticated
USING (auth.role() = 'authenticated');

CREATE POLICY "Admins podem gerenciar imoveis_vendedores"
ON public.imoveis_vendedores FOR ALL
TO authenticated
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');

-- ============================================
-- FASE 3: PROTEGER STORAGE
-- ============================================

-- Tornar bucket privado
UPDATE storage.buckets 
SET public = false 
WHERE id = 'formulario-docs';

-- Política para admins autenticados poderem ver documentos
CREATE POLICY "Admins podem ver documentos no storage"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'formulario-docs');

-- Política para admins autenticados poderem fazer upload
CREATE POLICY "Admins podem fazer upload de documentos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'formulario-docs');

-- Política para admins autenticados poderem atualizar
CREATE POLICY "Admins podem atualizar documentos"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'formulario-docs');

-- Política para admins autenticados poderem deletar
CREATE POLICY "Admins podem deletar documentos"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'formulario-docs');