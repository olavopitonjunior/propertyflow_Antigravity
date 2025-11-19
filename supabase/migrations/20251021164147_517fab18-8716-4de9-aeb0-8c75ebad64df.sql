-- Criar tabela para armazenar formulários em andamento
CREATE TABLE IF NOT EXISTS public.formularios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID UNIQUE NOT NULL,
  usuario_nome TEXT NOT NULL,
  usuario_email TEXT NOT NULL,
  usuario_telefone TEXT NOT NULL,
  dados_completos JSONB DEFAULT '{}'::jsonb,
  status TEXT DEFAULT 'em_andamento',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Habilitar RLS
ALTER TABLE public.formularios ENABLE ROW LEVEL SECURITY;

-- Política para permitir acesso público aos formulários (sem autenticação)
CREATE POLICY "Permitir acesso público aos formulários"
ON public.formularios
FOR ALL
USING (true)
WITH CHECK (true);

-- Trigger para atualizar updated_at automaticamente
CREATE TRIGGER update_formularios_updated_at
BEFORE UPDATE ON public.formularios
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- Índice para melhorar performance de buscas por session_id
CREATE INDEX idx_formularios_session_id ON public.formularios(session_id);

-- Índice para melhorar performance de buscas por email
CREATE INDEX idx_formularios_email ON public.formularios(usuario_email);