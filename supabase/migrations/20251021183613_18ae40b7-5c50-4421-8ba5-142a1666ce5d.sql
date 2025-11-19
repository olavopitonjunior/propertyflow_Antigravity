-- Criar bucket de storage para documentos
INSERT INTO storage.buckets (id, name, public)
VALUES ('formulario-docs', 'formulario-docs', true)
ON CONFLICT (id) DO NOTHING;

-- RLS Policies para Storage
CREATE POLICY "Permitir upload público"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'formulario-docs');

CREATE POLICY "Permitir leitura pública"
ON storage.objects FOR SELECT
USING (bucket_id = 'formulario-docs');

CREATE POLICY "Permitir delete para autenticados"
ON storage.objects FOR DELETE
USING (bucket_id = 'formulario-docs' AND auth.role() = 'authenticated');