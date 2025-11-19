-- Adicionar coluna codigo_proposta à tabela formularios
ALTER TABLE formularios 
ADD COLUMN codigo_proposta TEXT;

-- Criar índice para melhor performance
CREATE INDEX idx_formularios_codigo_proposta 
ON formularios(codigo_proposta);

-- Adicionar coluna clausulas_padrao à tabela system_config
ALTER TABLE system_config 
ADD COLUMN clausulas_padrao JSONB DEFAULT '{
  "multaPenalMoratoria": 2.00,
  "jurosMensaisAtraso": 1.00,
  "prazoAtrasoRescisao": 30,
  "multaCominatoriaDiaria": 100.00,
  "multaPenalCompensatoria": 20.00,
  "prazoMultaRescisoria": 10,
  "baseCalculoMultaRescisoria": "valor-contrato",
  "atualizacaoMonetaria": "IGPM",
  "tipoForo": "justica-publica"
}'::jsonb;