-- Adicionar campo entity_local_id para armazenar ID local temporário
-- e permitir NULL em pessoa_id e imovel_id durante preenchimento do formulário
ALTER TABLE documentos
  ALTER COLUMN pessoa_id DROP NOT NULL,
  ALTER COLUMN imovel_id DROP NOT NULL,
  ADD COLUMN entity_local_id TEXT;

-- Comentário explicativo
COMMENT ON COLUMN documentos.entity_local_id IS 
  'ID local temporário da entidade (vendedor/comprador/imovel) usado durante preenchimento do formulário. Após finalização, será vinculado ao UUID real em pessoa_id ou imovel_id.';