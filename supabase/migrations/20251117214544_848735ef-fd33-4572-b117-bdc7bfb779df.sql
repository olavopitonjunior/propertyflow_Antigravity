-- Drop old tables
DROP TABLE IF EXISTS public.imoveis_vendedores CASCADE;
DROP TABLE IF EXISTS public.pessoas CASCADE;

-- Create vendedores table
CREATE TABLE public.vendedores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contrato_id UUID NOT NULL REFERENCES public.contratos(id) ON DELETE CASCADE,
  tipo_pessoa TEXT NOT NULL CHECK (tipo_pessoa IN ('fisica', 'juridica')),
  
  -- Pessoa Física
  nome TEXT,
  cpf TEXT,
  rg TEXT,
  nacionalidade TEXT DEFAULT 'Brasileira',
  estado_civil TEXT,
  profissao TEXT,
  data_nascimento DATE,
  
  -- Pessoa Jurídica
  razao_social TEXT,
  cnpj TEXT,
  representante_dados JSONB,
  
  -- Contato
  email TEXT,
  telefone TEXT,
  
  -- Endereço Pessoa Física
  cep TEXT,
  logradouro TEXT,
  numero TEXT,
  complemento TEXT,
  cidade TEXT,
  uf TEXT,
  
  -- Endereço Pessoa Jurídica
  cep_empresa TEXT,
  logradouro_empresa TEXT,
  numero_empresa TEXT,
  complemento_empresa TEXT,
  cidade_empresa TEXT,
  uf_empresa TEXT,
  
  -- Dados adicionais
  conjuge_dados JSONB,
  procurador_dados JSONB,
  tem_procurador BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create compradores table
CREATE TABLE public.compradores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contrato_id UUID NOT NULL REFERENCES public.contratos(id) ON DELETE CASCADE,
  tipo_pessoa TEXT NOT NULL CHECK (tipo_pessoa IN ('fisica', 'juridica')),
  
  -- Pessoa Física
  nome TEXT,
  cpf TEXT,
  rg TEXT,
  nacionalidade TEXT DEFAULT 'Brasileira',
  estado_civil TEXT,
  profissao TEXT,
  data_nascimento DATE,
  
  -- Pessoa Jurídica
  razao_social TEXT,
  cnpj TEXT,
  representante_dados JSONB,
  
  -- Contato
  email TEXT,
  telefone TEXT,
  
  -- Endereço Pessoa Física
  cep TEXT,
  logradouro TEXT,
  numero TEXT,
  complemento TEXT,
  cidade TEXT,
  uf TEXT,
  
  -- Endereço Pessoa Jurídica
  cep_empresa TEXT,
  logradouro_empresa TEXT,
  numero_empresa TEXT,
  complemento_empresa TEXT,
  cidade_empresa TEXT,
  uf_empresa TEXT,
  
  -- Dados adicionais
  conjuge_dados JSONB,
  procurador_dados JSONB,
  tem_procurador BOOLEAN DEFAULT false,
  
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.vendedores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compradores ENABLE ROW LEVEL SECURITY;

-- RLS Policies for vendedores
CREATE POLICY "Admins podem ver vendedores"
  ON public.vendedores FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins podem gerenciar vendedores"
  ON public.vendedores FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for compradores
CREATE POLICY "Admins podem ver compradores"
  ON public.compradores FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins podem gerenciar compradores"
  ON public.compradores FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Create indexes for better performance
CREATE INDEX idx_vendedores_contrato_id ON public.vendedores(contrato_id);
CREATE INDEX idx_compradores_contrato_id ON public.compradores(contrato_id);