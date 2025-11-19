-- Adicionar constraint UNIQUE na coluna session_id da tabela formularios
ALTER TABLE formularios 
ADD CONSTRAINT unique_session_id UNIQUE (session_id);