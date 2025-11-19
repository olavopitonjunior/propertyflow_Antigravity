-- ============================================================================
-- FASE 1: CRIAR TABELA CORRETORES
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.corretores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  telefone TEXT,
  cpf TEXT,
  creci TEXT,
  banco TEXT,
  agencia TEXT,
  conta TEXT,
  tipo_conta TEXT,
  pix TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.corretores ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para corretores
CREATE POLICY "Permitir tudo em corretores"
  ON public.corretores
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_corretores_email ON public.corretores(email);
CREATE INDEX IF NOT EXISTS idx_corretores_cpf ON public.corretores(cpf);

-- Trigger para updated_at
CREATE TRIGGER update_corretores_updated_at
  BEFORE UPDATE ON public.corretores
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- FASE 2: ADICIONAR FKS PARA CORRETOR E CAMPOS FALTANTES EM CONTRATOS
-- ============================================================================

-- Adicionar corretor_id em formularios
ALTER TABLE public.formularios 
  ADD COLUMN IF NOT EXISTS corretor_id UUID REFERENCES public.corretores(id) ON DELETE SET NULL;

-- Adicionar corretor_id em contratos
ALTER TABLE public.contratos 
  ADD COLUMN IF NOT EXISTS corretor_id UUID REFERENCES public.corretores(id) ON DELETE SET NULL;

-- Adicionar campos faltantes em contratos
ALTER TABLE public.contratos 
  ADD COLUMN IF NOT EXISTS observacoes TEXT,
  ADD COLUMN IF NOT EXISTS codigo_proposta TEXT;

-- Índices
CREATE INDEX IF NOT EXISTS idx_formularios_corretor_id ON public.formularios(corretor_id);
CREATE INDEX IF NOT EXISTS idx_contratos_corretor_id ON public.contratos(corretor_id);

-- ============================================================================
-- FASE 3: ADICIONAR FK ENTRE FORMULARIOS E CONTRATOS
-- ============================================================================

-- Adicionar contrato_id em formularios
ALTER TABLE public.formularios 
  ADD COLUMN IF NOT EXISTS contrato_id UUID REFERENCES public.contratos(id) ON DELETE SET NULL;

-- Índice
CREATE INDEX IF NOT EXISTS idx_formularios_contrato_id ON public.formularios(contrato_id);

-- ============================================================================
-- FASE 4: CRIAR TABELA IMOVEIS_VENDEDORES (N:N)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.imoveis_vendedores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  imovel_id UUID NOT NULL REFERENCES public.imoveis(id) ON DELETE CASCADE,
  vendedor_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(imovel_id, vendedor_id)
);

-- Habilitar RLS
ALTER TABLE public.imoveis_vendedores ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Permitir tudo em imoveis_vendedores"
  ON public.imoveis_vendedores
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_imoveis_vendedores_imovel ON public.imoveis_vendedores(imovel_id);
CREATE INDEX IF NOT EXISTS idx_imoveis_vendedores_vendedor ON public.imoveis_vendedores(vendedor_id);

-- ============================================================================
-- FASE 5: CRIAR TABELA DOCUMENTOS
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.documentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contrato_id UUID REFERENCES public.contratos(id) ON DELETE CASCADE,
  imovel_id UUID REFERENCES public.imoveis(id) ON DELETE CASCADE,
  pessoa_id UUID REFERENCES public.pessoas(id) ON DELETE CASCADE,
  categoria TEXT NOT NULL CHECK (categoria IN ('vendedor', 'comprador', 'imovel', 'contrato', 'outros')),
  tipo_documento TEXT NOT NULL,
  nome_arquivo TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  url_publica TEXT,
  tamanho_bytes BIGINT,
  mime_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.documentos ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Permitir tudo em documentos"
  ON public.documentos
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_documentos_contrato ON public.documentos(contrato_id);
CREATE INDEX IF NOT EXISTS idx_documentos_imovel ON public.documentos(imovel_id);
CREATE INDEX IF NOT EXISTS idx_documentos_pessoa ON public.documentos(pessoa_id);
CREATE INDEX IF NOT EXISTS idx_documentos_categoria ON public.documentos(categoria);

-- Trigger para updated_at
CREATE TRIGGER update_documentos_updated_at
  BEFORE UPDATE ON public.documentos
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- FASE 6: MIGRAR DADOS EXISTENTES DE CORRETORES
-- ============================================================================

-- Inserir corretores únicos a partir dos formulários existentes
INSERT INTO public.corretores (nome, email, telefone, cpf, creci, banco, agencia, conta, tipo_conta, pix)
SELECT DISTINCT
  usuario_nome,
  usuario_email,
  usuario_telefone,
  dados_completos->'corretor'->>'cpf',
  dados_completos->'corretor'->>'creci',
  dados_completos->'corretor'->>'banco',
  dados_completos->'corretor'->>'agencia',
  dados_completos->'corretor'->>'conta',
  dados_completos->'corretor'->>'tipoConta',
  dados_completos->'corretor'->>'pix'
FROM public.formularios
WHERE usuario_email IS NOT NULL
ON CONFLICT (email) DO NOTHING;

-- Atualizar formularios.corretor_id com base no email
UPDATE public.formularios f
SET corretor_id = c.id
FROM public.corretores c
WHERE f.usuario_email = c.email;