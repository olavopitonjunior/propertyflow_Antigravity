import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface DocumentUploadProps {
  sessionId: string;
  category: "vendedores" | "compradores" | "imoveis";
  entityId: string;
  formularioId: string | null; // Aceitar null explicitamente
  onUploadComplete?: (files: UploadedFile[]) => void;
}

export interface UploadedFile {
  name: string;
  url: string;
  path: string;
}

export const DocumentUpload = ({
  sessionId,
  category,
  entityId,
  formularioId,
  onUploadComplete,
}: DocumentUploadProps) => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);

  // Validar formularioId ao montar
  useEffect(() => {
    console.log("📄 DocumentUpload montado:", {
      sessionId,
      category,
      entityId,
      formularioId,
    });
    setIsReady(!!formularioId && formularioId !== "");
  }, [formularioId, sessionId, category, entityId]);

  // Carregar documentos existentes ao montar
  useEffect(() => {
    console.log("📄 DocumentUpload - Debug:", {
      isReady,
      formularioId,
      category,
      entityId
    });
    
    if (isReady) {
      loadExistingDocuments();
    } else {
      console.warn("⚠️ DocumentUpload não está pronto - formularioId:", formularioId);
      setLoading(false); // Liberar interface mesmo sem formularioId
    }
  }, [isReady, formularioId, category, entityId]);

  const loadExistingDocuments = async () => {
    if (!formularioId) {
      setLoading(false);
      return;
    }

    try {
      // Converter category (plural) para categoria (singular)
      const categoriaSingular = category === 'vendedores' ? 'vendedor' : 
                                category === 'compradores' ? 'comprador' : 'imovel';
      
      const { data, error } = await supabase
        .from("documentos")
        .select("*")
        .eq("formulario_id", formularioId)
        .eq("categoria", categoriaSingular);

      if (error) {
        console.error("Erro ao carregar documentos:", error);
        return;
      }

      if (data) {
        // Filtrar por entity_local_id (ID local temporário)
        const filtered = data.filter(d => d.entity_local_id === entityId);

        const loadedFiles = filtered.map(d => ({
          name: d.nome_arquivo,
          url: d.url_publica || '',
          path: d.storage_path
        }));

        setFiles(loadedFiles);
      }
    } catch (error) {
      console.error("Erro ao carregar documentos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    // ETAPA 2: Verificar autenticação PRIMEIRO
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error("Você precisa estar logado para fazer upload de documentos");
      console.error("❌ Usuário não autenticado");
      e.target.value = "";
      return;
    }

    console.log("✅ Usuário autenticado:", session.user.id);

    // Bloquear upload se não estiver pronto
    if (!isReady || !formularioId) {
      toast.error("Aguarde o carregamento do formulário antes de fazer upload");
      e.target.value = ""; // Reset input
      return;
    }

    const allowedTypes = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
    const maxSize = 10 * 1024 * 1024; // 10MB

    setUploading(true);

    try {
      const uploadedFiles: UploadedFile[] = [];

      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];

        // Validar tipo
        if (!allowedTypes.includes(file.type)) {
          toast.error(`Arquivo ${file.name}: tipo não permitido. Use PDF, JPG, PNG ou JPEG`);
          continue;
        }

        // Validar tamanho
        if (file.size > maxSize) {
          toast.error(`Arquivo ${file.name}: tamanho máximo de 10MB excedido`);
          continue;
        }

        // Upload para Supabase Storage
        const fileExt = file.name.split(".").pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${sessionId}/${category}/${entityId}/${fileName}`;

        console.log("📤 Iniciando upload:", {
          fileName: file.name,
          filePath,
          formularioId
        });

        const { data, error } = await supabase.storage
          .from("formulario-docs")
          .upload(filePath, file);

        if (error) {
          console.error("❌ Erro no upload para storage:", error);
          toast.error(`Erro ao fazer upload de ${file.name}`);
          continue;
        }

        console.log("✅ Upload para storage concluído:", data);

        // Obter URL assinada (bucket agora é privado)
        const { data: urlData, error: urlError } = await supabase.storage
          .from("formulario-docs")
          .createSignedUrl(filePath, 31536000); // 1 ano (máximo permitido)

        if (urlError || !urlData) {
          console.error("Erro ao criar URL assinada:", urlError);
          toast.error(`Erro ao processar ${file.name}`);
          continue;
        }

        // Mapeamento explícito de categorias
        const CATEGORY_MAP = {
          'vendedores': 'vendedor',
          'compradores': 'comprador',
          'imoveis': 'imovel'
        } as const;

        const categoriaFinal = CATEGORY_MAP[category as keyof typeof CATEGORY_MAP];

        if (!categoriaFinal) {
          console.error("❌ Categoria prop inválida:", category);
          toast.error("Erro interno: categoria de documento inválida");
          continue;
        }

        const docData = {
          formulario_id: formularioId,
          contrato_id: null,
          imovel_id: null,
          pessoa_id: null,
          entity_local_id: entityId,
          nome_arquivo: file.name,
          storage_path: filePath,
          url_publica: urlData.signedUrl,
          tipo_documento: categoriaFinal,
          categoria: categoriaFinal,
          tamanho_bytes: file.size,
          mime_type: file.type,
        };

        // Log JSON completo para debug
        console.log("💾 INSERT JSON:", JSON.stringify(docData, null, 2));

        const { error: docError } = await (supabase as any)
          .from("documentos")
          .insert(docData);

        if (docError) {
          console.error("❌ ERRO ao inserir documento:", {
            error: docError,
            code: docError.code,
            message: docError.message,
            details: docError.details
          });
          
          // MOSTRAR ERRO AO USUÁRIO
          toast.error(`Erro ao salvar documento: ${docError.message}`);
          
          // ROLLBACK: Remover do storage se falhou inserir no banco
          console.log("🔄 Removendo arquivo do storage (rollback)...");
          await supabase.storage
            .from("formulario-docs")
            .remove([filePath]);
          
          continue; // Pular este arquivo
        }

        console.log("✅ Documento salvo com sucesso no banco");

        uploadedFiles.push({
          name: file.name,
          url: urlData.signedUrl,
          path: filePath,
        });
      }

      if (uploadedFiles.length > 0) {
        const newFiles = [...files, ...uploadedFiles];
        setFiles(newFiles);
        onUploadComplete?.(newFiles);
        toast.success(`${uploadedFiles.length} arquivo(s) enviado(s) com sucesso`);
      }
    } catch (error) {
      console.error("Erro ao fazer upload:", error);
      toast.error("Erro ao enviar arquivos");
    } finally {
      setUploading(false);
      e.target.value = ""; // Reset input
    }
  };

  const handleRemoveFile = async (file: UploadedFile) => {
    try {
      // ETAPA 7: Deletar do banco de dados PRIMEIRO
      const { error: dbError } = await supabase
        .from("documentos")
        .delete()
        .eq("storage_path", file.path);

      if (dbError) {
        console.error("❌ Erro ao deletar do banco:", dbError);
        toast.error("Erro ao remover documento do banco");
        return;
      }

      console.log("✅ Documento removido do banco");

      // Deletar do storage
      const { error: storageError } = await supabase.storage
        .from("formulario-docs")
        .remove([file.path]);

      if (storageError) {
        console.error("❌ Erro ao remover do storage:", storageError);
        toast.error("Erro ao remover arquivo do storage");
        return;
      }

      console.log("✅ Arquivo removido do storage");

      const newFiles = files.filter((f) => f.path !== file.path);
      setFiles(newFiles);
      onUploadComplete?.(newFiles);
      toast.success("Arquivo removido com sucesso");
    } catch (error) {
      console.error("❌ Erro ao remover arquivo:", error);
      toast.error("Erro ao remover arquivo");
    }
  };

  // Mostrar loading se formulário ainda não carregou
  if (!isReady) {
    return (
      <div className="border-2 border-dashed rounded-lg p-6 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Carregando... Aguarde para fazer upload
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="border-2 border-dashed rounded-lg p-6 text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Carregando documentos...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
        <input
          type="file"
          id={`file-upload-${category}-${entityId}`}
          className="hidden"
          multiple
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={handleFileChange}
          disabled={uploading}
        />
        <label
          htmlFor={`file-upload-${category}-${entityId}`}
          className="cursor-pointer"
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Enviando arquivos...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Upload className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Clique para selecionar arquivos ou arraste aqui
              </p>
              <p className="text-xs text-muted-foreground">
                PDF, JPG, PNG ou JPEG (máx. 10MB por arquivo)
              </p>
            </div>
          )}
        </label>
      </div>

      {files.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Arquivos enviados:</h4>
          {files.map((file) => (
            <div
              key={file.path}
              className="flex items-center justify-between p-3 bg-muted rounded-lg"
            >
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm truncate max-w-[200px]">{file.name}</span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleRemoveFile(file)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
