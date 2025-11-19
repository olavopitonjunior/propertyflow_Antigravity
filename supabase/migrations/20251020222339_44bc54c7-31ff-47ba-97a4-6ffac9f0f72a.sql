-- Criar tabela principal de contratos
CREATE TABLE public.contratos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  status TEXT DEFAULT 'rascunho' NOT NULL CHECK (status IN ('rascunho', 'completo', 'enviado')),
  
  -- Dados do webhook
  webhook_url TEXT,
  webhook_enviado_em TIMESTAMPTZ,
  
  -- Página 3: Detalhes do negócio
  incluso_no_preco TEXT,
  ocupacao_atual TEXT,
  contrato_locacao TEXT,
  data_preferencia DATE,
  entrega_posse TEXT,
  outro_momento_entrega TEXT,
  situacao_condominio TEXT,
  quantidade_vagas INTEGER DEFAULT 0,
  tipo_vaga TEXT,
  multa_penal_moratoria DECIMAL(5,2) DEFAULT 2.00,
  juros_mensais_atraso DECIMAL(5,2) DEFAULT 1.00,
  atualizacao_monetaria TEXT DEFAULT 'IGPM',
  prazo_atraso_rescisao INTEGER DEFAULT 30,
  multa_cominatoria_diaria DECIMAL(10,2) DEFAULT 100.00,
  multa_penal_compensatoria DECIMAL(5,2) DEFAULT 20.00,
  prazo_multa_rescisoria INTEGER DEFAULT 10,
  base_calculo_multa_rescisoria TEXT DEFAULT 'valor-contrato',
  tipo_foro TEXT DEFAULT 'justica-publica'
);

-- Criar tabela de pessoas (vendedores e compradores)
CREATE TABLE public.pessoas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contrato_id UUID REFERENCES public.contratos(id) ON DELETE CASCADE NOT NULL,
  tipo_pessoa TEXT NOT NULL CHECK (tipo_pessoa IN ('fisica', 'juridica')),
  papel TEXT NOT NULL CHECK (papel IN ('vendedor', 'comprador')),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  
  -- Dados Pessoa Física
  nome TEXT,
  cpf TEXT,
  rg TEXT,
  nacionalidade TEXT DEFAULT 'Brasileira',
  estado_civil TEXT,
  profissao TEXT,
  email TEXT,
  telefone TEXT,
  data_nascimento DATE,
  
  -- Endereço
  cep TEXT,
  logradouro TEXT,
  numero TEXT,
  complemento TEXT,
  cidade TEXT,
  uf TEXT,
  
  -- Pessoa Jurídica
  razao_social TEXT,
  cnpj TEXT,
  cep_empresa TEXT,
  logradouro_empresa TEXT,
  numero_empresa TEXT,
  complemento_empresa TEXT,
  cidade_empresa TEXT,
  uf_empresa TEXT,
  
  -- Procurador (para PF)
  tem_procurador BOOLEAN DEFAULT false,
  procurador_dados JSONB,
  
  -- Cônjuge (para PF casado/união estável)
  conjuge_dados JSONB,
  
  -- Representante Legal (para PJ)
  representante_dados JSONB
);

-- Criar tabela de imóveis
CREATE TABLE public.imoveis (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contrato_id UUID REFERENCES public.contratos(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  
  -- Localização
  cep TEXT NOT NULL,
  endereco TEXT NOT NULL,
  numero TEXT,
  complemento TEXT,
  bairro TEXT,
  cidade TEXT,
  estado TEXT,
  
  -- Identificação
  matricula TEXT NOT NULL,
  contribuinte TEXT,
  cartorio TEXT,
  descricao TEXT NOT NULL,
  
  -- Status da propriedade
  status_propriedade TEXT,
  outro_status_descricao TEXT,
  saldo_devedor DECIMAL(15,2),
  
  -- Débitos do imóvel (array de objetos)
  debitos_imovel JSONB DEFAULT '[]'::jsonb,
  debitos_consumo JSONB DEFAULT '[]'::jsonb,
  outros_debitos TEXT,
  
  -- Vaga de garagem com registro separado
  vaga_registro_separado JSONB
);

-- Criar tabela de pagamentos
CREATE TABLE public.pagamentos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contrato_id UUID REFERENCES public.contratos(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  
  -- Valores principais
  forma_pagamento TEXT NOT NULL CHECK (forma_pagamento IN ('com-financiamento', 'sem-financiamento')),
  valor_total DECIMAL(15,2) NOT NULL,
  valor_total_comissao DECIMAL(15,2) NOT NULL,
  comissao_percentual DECIMAL(5,2),
  
  -- Parcelas (array de objetos)
  parcelas JSONB DEFAULT '[]'::jsonb,
  
  -- Outras formas de pagamento
  sinal_arras DECIMAL(15,2),
  recursos_proprios_escritura DECIMAL(15,2),
  fgts DECIMAL(15,2),
  cessao_cota_consorcio DECIMAL(15,2),
  cessao_consorcio_descricao TEXT,
  outras_formas DECIMAL(15,2),
  outras_formas_descricao TEXT,
  alienacao_fiduciaria DECIMAL(15,2),
  
  -- Comissão
  quem_paga_comissao TEXT,
  outro_quem_paga TEXT,
  quando_paga_comissao TEXT,
  outro_quando_paga TEXT
);

-- Habilitar RLS
ALTER TABLE public.contratos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pessoas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.imoveis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;

-- Políticas RLS (público para esta versão - pode ser restrito depois com autenticação)
CREATE POLICY "Permitir tudo em contratos" ON public.contratos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir tudo em pessoas" ON public.pessoas FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir tudo em imoveis" ON public.imoveis FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Permitir tudo em pagamentos" ON public.pagamentos FOR ALL USING (true) WITH CHECK (true);

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger para updated_at em contratos
CREATE TRIGGER update_contratos_updated_at
  BEFORE UPDATE ON public.contratos
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();