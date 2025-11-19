-- Remove check constraint que está causando problemas
ALTER TABLE documentos DROP CONSTRAINT IF EXISTS documentos_categoria_check;

-- Adiciona índice para performance
CREATE INDEX IF NOT EXISTS idx_documentos_categoria ON documentos(categoria);

-- Adiciona índice para entity_local_id que é usado nas queries
CREATE INDEX IF NOT EXISTS idx_documentos_entity_local_id ON documentos(entity_local_id);