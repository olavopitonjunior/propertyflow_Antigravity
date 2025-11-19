import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { 
  FileText, 
  Download, 
  Trash2, 
  Search, 
  ChevronLeft, 
  Loader2,
  HardDrive,
  Files,
  FolderOpen
} from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import JSZip from "jszip";
import { saveAs } from "file-saver";

interface DocumentoComFormulario {
  id: string;
  nome_arquivo: string;
  categoria: string;
  tamanho_bytes: number;
  created_at: string;
  storage_path: string;
  url_publica: string;
  mime_type: string;
  formulario_id: string;
  formulario: {
    session_id: string;
    usuario_nome: string;
    codigo_proposta: string;
    dados_completos: any;
    created_at: string;
  };
}

interface FormularioGroup {
  formulario_id: string;
  codigo_proposta: string;
  usuario_nome: string;
  endereco: string;
  documentos: DocumentoComFormulario[];
  totalSize: number;
  created_at: string;
}

export default function Documentos() {
  const navigate = useNavigate();
  const [documentos, setDocumentos] = useState<DocumentoComFormulario[]>([]);
  const [filteredFormularios, setFilteredFormularios] = useState<FormularioGroup[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDocs, setSelectedDocs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; multiple: boolean }>({ open: false, multiple: false });
  const [sortBy, setSortBy] = useState<"data" | "tamanho">("data");
  
  const [stats, setStats] = useState({
    totalDocumentos: 0,
    espacoOcupado: 0,
  });

  // Debug logs para verificar versão do código
  useEffect(() => {
    console.log('📁 Documentos.tsx - VERSÃO ATUALIZADA - v2.0');
    console.log('🔄 Ordenação:', sortBy);
    console.log('📊 Total de formulários:', filteredFormularios.length);
    console.log('📄 Total de documentos:', documentos.length);
  }, [sortBy, filteredFormularios, documentos]);

  useEffect(() => {
    loadDocumentos();
  }, []);

  useEffect(() => {
    filterAndGroupDocumentos();
  }, [documentos, searchTerm, sortBy]);

  const loadDocumentos = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("documentos")
        .select(`
          *,
          formulario:formularios!formulario_id(
            session_id,
            usuario_nome,
            codigo_proposta,
            dados_completos,
            created_at
          )
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const documentosComFormulario = (data || []).map(doc => ({
        ...doc,
        formulario: doc.formulario || { 
          session_id: "Sem sessão", 
          usuario_nome: "Sem formulário",
          codigo_proposta: "N/A",
          dados_completos: {},
          created_at: doc.created_at
        },
      }));

      setDocumentos(documentosComFormulario);
      calcularEstatisticas(documentosComFormulario);
    } catch (error: any) {
      toast.error("Erro ao carregar documentos: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const calcularEstatisticas = (docs: DocumentoComFormulario[]) => {
    setStats({
      totalDocumentos: docs.length,
      espacoOcupado: docs.reduce((acc, doc) => acc + (doc.tamanho_bytes || 0), 0),
    });
  };

  const extrairEndereco = (dadosCompletos: any): string => {
    try {
      const imovel = dadosCompletos?.imoveis?.[0];
      if (!imovel) return "Endereço não informado";
      
      const partes = [
        imovel.endereco,
        imovel.numero,
        imovel.bairro,
        imovel.cidade,
        imovel.estado
      ].filter(Boolean);
      
      return partes.length > 0 ? partes.join(", ") : "Endereço não informado";
    } catch {
      return "Endereço não informado";
    }
  };

  const filterAndGroupDocumentos = () => {
    console.log('🔍 Filtrando documentos...', {
      total: documentos.length,
      searchTerm,
      sortBy
    });
    
    // Filtrar por busca
    let filtered = documentos;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = documentos.filter(doc =>
        doc.nome_arquivo.toLowerCase().includes(term) ||
        doc.formulario.usuario_nome.toLowerCase().includes(term) ||
        doc.formulario.codigo_proposta?.toLowerCase().includes(term) ||
        extrairEndereco(doc.formulario.dados_completos).toLowerCase().includes(term)
      );
    }

    // Agrupar por formulário
    const grouped = filtered.reduce((acc, doc) => {
      const key = doc.formulario_id;
      if (!acc[key]) {
        acc[key] = {
          formulario_id: doc.formulario_id,
          codigo_proposta: doc.formulario.codigo_proposta || "N/A",
          usuario_nome: doc.formulario.usuario_nome,
          endereco: extrairEndereco(doc.formulario.dados_completos),
          documentos: [],
          totalSize: 0,
          created_at: doc.formulario.created_at || doc.created_at,
        };
      }
      acc[key].documentos.push(doc);
      acc[key].totalSize += doc.tamanho_bytes || 0;
      return acc;
    }, {} as Record<string, FormularioGroup>);

    // Ordenar
    let formularios = Object.values(grouped);
    if (sortBy === "data") {
      formularios.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else {
      formularios.sort((a, b) => b.totalSize - a.totalSize);
    }

    console.log('✅ Formulários agrupados:', formularios.length);
    if (formularios[0]) {
      console.log('🏷️ Primeiro formulário:', {
        codigo: formularios[0].codigo_proposta,
        endereco: formularios[0].endereco,
        docs: formularios[0].documentos.length,
        size: formularios[0].totalSize
      });
    }

    setFilteredFormularios(formularios);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const handleSelectDoc = (docId: string) => {
    setSelectedDocs(prev =>
      prev.includes(docId) ? prev.filter(id => id !== docId) : [...prev, docId]
    );
  };

  const baixarDocumento = async (documento: DocumentoComFormulario) => {
    try {
      const { data, error } = await supabase.storage
        .from("formulario-docs")
        .download(documento.storage_path);

      if (error) throw error;

      const blob = new Blob([data], { type: documento.mime_type });
      saveAs(blob, documento.nome_arquivo);
      toast.success("Download concluído!");
    } catch (error: any) {
      toast.error("Erro ao baixar arquivo: " + error.message);
    }
  };

  const baixarSelecionados = async () => {
    if (selectedDocs.length === 0) return;

    try {
      toast.info("Preparando download...");
      const zip = new JSZip();
      const docsParaBaixar = documentos.filter(d => selectedDocs.includes(d.id));

      for (const doc of docsParaBaixar) {
        const { data, error } = await supabase.storage
          .from("formulario-docs")
          .download(doc.storage_path);

        if (error) {
          console.error(`Erro ao baixar ${doc.nome_arquivo}:`, error);
          continue;
        }

        zip.file(`${doc.categoria}/${doc.nome_arquivo}`, data);
      }

      const blob = await zip.generateAsync({ type: "blob" });
      saveAs(blob, `documentos-${Date.now()}.zip`);
      toast.success(`${docsParaBaixar.length} documentos baixados!`);
      setSelectedDocs([]);
    } catch (error: any) {
      toast.error("Erro ao criar arquivo ZIP: " + error.message);
    }
  };

  const excluirSelecionados = async () => {
    if (selectedDocs.length === 0) return;

    try {
      const docsParaExcluir = documentos.filter(d => selectedDocs.includes(d.id));
      
      const paths = docsParaExcluir.map(d => d.storage_path);
      const { error: storageError } = await supabase.storage
        .from("formulario-docs")
        .remove(paths);

      if (storageError) throw storageError;

      const { error: dbError } = await supabase
        .from("documentos")
        .delete()
        .in("id", selectedDocs);

      if (dbError) throw dbError;

      toast.success(`${selectedDocs.length} documentos excluídos permanentemente`);
      setSelectedDocs([]);
      setDeleteDialog({ open: false, multiple: false });
      loadDocumentos();
    } catch (error: any) {
      toast.error("Erro ao excluir documentos: " + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate("/dashboard")} className="gap-2">
            <ChevronLeft className="h-4 w-4" />
            Voltar ao Dashboard
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Gerenciar Documentos</h1>
          <p className="text-muted-foreground">
            Visualize, baixe e gerencie todos os documentos enviados nos formulários
          </p>
        </div>

        {/* Estatísticas Simplificadas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Files className="h-4 w-4" />
                Total de Documentos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.totalDocumentos}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <HardDrive className="h-4 w-4" />
                Espaço Ocupado
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{formatBytes(stats.espacoOcupado)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Barra de ações */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por código, endereço ou nome..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={sortBy} onValueChange={(value: "data" | "tamanho") => setSortBy(value)}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
              <SelectContent>
                <SelectItem value="data">📅 Mais Recentes (Data)</SelectItem>
                <SelectItem value="tamanho">📦 Maior Tamanho (MB)</SelectItem>
              </SelectContent>
          </Select>

          {selectedDocs.length > 0 && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={baixarSelecionados}>
                <Download className="h-4 w-4 mr-2" />
                Baixar ({selectedDocs.length})
              </Button>
              <Button
                variant="destructive"
                onClick={() => setDeleteDialog({ open: true, multiple: true })}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Excluir ({selectedDocs.length})
              </Button>
            </div>
          )}
        </div>

        {/* Lista de formulários */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredFormularios.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {searchTerm ? "Nenhum documento encontrado" : "Nenhum documento enviado ainda"}
              </p>
            </CardContent>
          </Card>
        ) : (
          <Accordion type="single" collapsible className="space-y-4">
            {filteredFormularios.map((form) => (
              <AccordionItem key={form.formulario_id} value={form.formulario_id} className="border rounded-lg">
                <AccordionTrigger className="px-6 hover:no-underline">
                  <div className="flex items-start justify-between w-full pr-4">
                    <div className="flex items-center gap-3 text-left">
                      <FolderOpen className="h-5 w-5 text-primary flex-shrink-0" />
                      <div>
                        <div className="font-semibold">
                          Cód. {form.codigo_proposta} - {form.usuario_nome}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {form.endereco}
                        </div>
                      </div>
                    </div>
                    <Badge variant="secondary" className="ml-2 flex-shrink-0">
                      {form.documentos.length} docs • {formatBytes(form.totalSize)}
                    </Badge>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-4">
                  <div className="space-y-2 mt-2">
                    {form.documentos.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          <Checkbox
                            checked={selectedDocs.includes(doc.id)}
                            onCheckedChange={() => handleSelectDoc(doc.id)}
                          />
                          <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{doc.nome_arquivo}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatBytes(doc.tamanho_bytes)} • {new Date(doc.created_at).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 ml-2">
                          <Button variant="ghost" size="icon" onClick={() => baixarDocumento(doc)}>
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedDocs([doc.id]);
                              setDeleteDialog({ open: true, multiple: false });
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
      </main>

      {/* Dialog de confirmação de exclusão */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {selectedDocs.length} documento(s)?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação é irreversível. Os documentos serão permanentemente removidos do armazenamento e do banco de dados.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={excluirSelecionados} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
