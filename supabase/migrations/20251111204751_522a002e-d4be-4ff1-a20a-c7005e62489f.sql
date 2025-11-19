-- 1. Criar enum para roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- 2. Criar tabela user_roles
CREATE TABLE public.user_roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    UNIQUE (user_id, role)
);

-- 3. Enable RLS na tabela user_roles
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 4. Criar função security definer para verificar roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- 5. Políticas RLS para user_roles
CREATE POLICY "Usuários podem ver seus próprios roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins podem gerenciar todos os roles"
ON public.user_roles
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 6. Atualizar políticas da tabela formularios
DROP POLICY IF EXISTS "Admins podem atualizar formulários" ON public.formularios;
DROP POLICY IF EXISTS "Admins podem deletar formulários" ON public.formularios;
DROP POLICY IF EXISTS "Admins podem ver todos os formulários" ON public.formularios;

CREATE POLICY "Admins podem ver todos os formulários"
ON public.formularios
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem criar formulários"
ON public.formularios
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem atualizar formulários"
ON public.formularios
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem deletar formulários"
ON public.formularios
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 7. Atualizar outras tabelas para usar roles
DROP POLICY IF EXISTS "Admins podem gerenciar contratos" ON public.contratos;
DROP POLICY IF EXISTS "Admins podem ver contratos" ON public.contratos;

CREATE POLICY "Admins podem ver contratos"
ON public.contratos
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem gerenciar contratos"
ON public.contratos
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins podem ver corretores" ON public.corretores;

CREATE POLICY "Admins podem ver corretores"
ON public.corretores
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem gerenciar corretores"
ON public.corretores
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins podem gerenciar documentos" ON public.documentos;
DROP POLICY IF EXISTS "Admins podem ver documentos" ON public.documentos;

CREATE POLICY "Admins podem ver documentos"
ON public.documentos
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem gerenciar documentos"
ON public.documentos
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins podem gerenciar imoveis" ON public.imoveis;
DROP POLICY IF EXISTS "Admins podem ver imoveis" ON public.imoveis;

CREATE POLICY "Admins podem ver imoveis"
ON public.imoveis
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem gerenciar imoveis"
ON public.imoveis
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins podem gerenciar imoveis_vendedores" ON public.imoveis_vendedores;
DROP POLICY IF EXISTS "Admins podem ver imoveis_vendedores" ON public.imoveis_vendedores;

CREATE POLICY "Admins podem ver imoveis_vendedores"
ON public.imoveis_vendedores
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem gerenciar imoveis_vendedores"
ON public.imoveis_vendedores
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins podem gerenciar pagamentos" ON public.pagamentos;
DROP POLICY IF EXISTS "Admins podem ver pagamentos" ON public.pagamentos;

CREATE POLICY "Admins podem ver pagamentos"
ON public.pagamentos
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem gerenciar pagamentos"
ON public.pagamentos
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins podem gerenciar pessoas" ON public.pessoas;
DROP POLICY IF EXISTS "Admins podem ver pessoas" ON public.pessoas;

CREATE POLICY "Admins podem ver pessoas"
ON public.pessoas
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem gerenciar pessoas"
ON public.pessoas
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Apenas usuários autenticados podem atualizar config" ON public.system_config;
DROP POLICY IF EXISTS "Apenas usuários autenticados podem ver config" ON public.system_config;

CREATE POLICY "Admins podem ver config"
ON public.system_config
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem atualizar config"
ON public.system_config
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Usuários podem atualizar seu próprio perfil" ON public.admin_profiles;
DROP POLICY IF EXISTS "Usuários podem ver seu próprio perfil" ON public.admin_profiles;

CREATE POLICY "Admins podem ver perfis"
ON public.admin_profiles
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins podem atualizar perfis"
ON public.admin_profiles
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 8. Inserir role admin para usuários existentes em admin_profiles
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role
FROM public.admin_profiles
ON CONFLICT (user_id, role) DO NOTHING;