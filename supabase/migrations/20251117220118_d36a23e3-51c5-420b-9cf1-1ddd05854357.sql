-- Corrigir constraint de status da tabela contratos
ALTER TABLE public.contratos 
DROP CONSTRAINT IF EXISTS contratos_status_check;

ALTER TABLE public.contratos 
ADD CONSTRAINT contratos_status_check 
CHECK (status IN ('rascunho', 'em_andamento', 'finalizado'));