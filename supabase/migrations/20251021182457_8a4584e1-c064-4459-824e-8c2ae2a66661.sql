-- Criar tabela de perfis de usuários admin
CREATE TABLE public.admin_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text NOT NULL,
  email text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;

-- Policies para admin_profiles
CREATE POLICY "Usuários podem ver seu próprio perfil"
  ON public.admin_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Usuários podem atualizar seu próprio perfil"
  ON public.admin_profiles FOR UPDATE
  USING (auth.uid() = id);

-- Criar tabela de configurações do sistema
CREATE TABLE public.system_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  emails_notificacao text[] DEFAULT '{}',
  webhook_url text,
  campos_obrigatorios jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Inserir configuração padrão
INSERT INTO public.system_config (id) 
VALUES ('00000000-0000-0000-0000-000000000001');

-- Enable RLS para system_config
ALTER TABLE public.system_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Apenas usuários autenticados podem ver config"
  ON public.system_config FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "Apenas usuários autenticados podem atualizar config"
  ON public.system_config FOR UPDATE
  USING (auth.role() = 'authenticated');

-- Trigger para criar perfil automaticamente quando novo usuário é criado
CREATE OR REPLACE FUNCTION public.handle_new_admin_user()
RETURNS trigger 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.admin_profiles (id, nome, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nome', 'Usuário'),
    NEW.email
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_admin_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_admin_user();

-- Adicionar trigger de updated_at para admin_profiles
CREATE TRIGGER update_admin_profiles_updated_at
  BEFORE UPDATE ON public.admin_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Adicionar trigger de updated_at para system_config
CREATE TRIGGER update_system_config_updated_at
  BEFORE UPDATE ON public.system_config
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Adicionar coluna documentos na tabela formularios
ALTER TABLE public.formularios
ADD COLUMN IF NOT EXISTS documentos jsonb DEFAULT '{
  "vendedores": [],
  "compradores": [],
  "imoveis": []
}'::jsonb;

-- Atualizar status possíveis para incluir 'rascunho' e 'finalizado'
-- (a coluna já existe, apenas documentando os status possíveis:
-- 'rascunho', 'em_andamento', 'finalizado')