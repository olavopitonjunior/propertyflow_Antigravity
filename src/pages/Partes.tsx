import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { FormHeader } from "@/components/FormHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Trash2, ChevronRight, ChevronLeft } from "lucide-react";
import { PessoaFisicaForm } from "@/components/forms/PessoaFisicaForm";
import { PessoaJuridicaForm } from "@/components/forms/PessoaJuridicaForm";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { SaveProgressButton } from "@/components/SaveProgressButton";
import { DocumentUpload } from "@/components/DocumentUpload";
import { Separator } from "@/components/ui/separator";
import { useAutoSave } from "@/hooks/useAutoSave";
import { useAutoSaveWithDebounce } from "@/hooks/useAutoSaveWithDebounce";
import { useFormData } from "@/hooks/useFormData";

interface Pessoa {
  id: string;
  tipo: 'fisica' | 'juridica';
  papel: 'vendedor' | 'comprador';
  dados: any;
}

const Partes = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams();

  // Valores padrão
  const defaultData = {
    vendedores: [
      { id: '1', tipo: 'fisica' as const, papel: 'vendedor' as const, dados: {} }
    ],
    compradores: [
      { id: '2', tipo: 'fisica' as const, papel: 'comprador' as const, dados: {} }
    ]
  };

  // Usar hook useFormData para carregar do banco primeiro
  const { data: savedData, loading } = useFormData(
    sessionId,
    'partes',
    defaultData
  );

  const [vendedores, setVendedores] = useState<Pessoa[]>(defaultData.vendedores);
  const [compradores, setCompradores] = useState<Pessoa[]>(defaultData.compradores);
  const [formularioId, setFormularioId] = useState<string | null>(null);
  const [loadingFormulario, setLoadingFormulario] = useState(true);
  const [formularioFinalizado, setFormularioFinalizado] = useState(false);

  const { saveProgress, isSaving } = useAutoSave();

  // Auto-save automático após 3 segundos de inatividade
  useAutoSaveWithDebounce({ vendedores, compradores }, 3000);

  // ETAPA 3: Carregar formularioId com loading state
  useEffect(() => {
    const loadFormularioId = async () => {
      if (!sessionId) {
        setLoadingFormulario(false);
        return;
      }

      setLoadingFormulario(true);
      try {
        const { data, error } = await supabase
          .from("formularios")
          .select("id, status")
          .eq("session_id", sessionId)
          .single();

        if (error || !data) {
          console.error("❌ Erro ao buscar formulário:", error);
          toast.error("Erro ao carregar formulário");
          return;
        }

        // Verificar se formulário está finalizado
        if (data.status === 'finalizado') {
          setFormularioFinalizado(true);
          // Redirect removido
          // toast.info("Este formulário já foi finalizado. Redirecionando...");
          // setTimeout(() => {
          //   navigate(`/formulario/${sessionId}/resumo`);
          // }, 1500);
          // return;
        }

        console.log("✅ FormularioId carregado:", data.id);
        setFormularioId(data.id);
      } catch (err) {
        console.error("❌ Exceção ao carregar formulário:", err);
      } finally {
        setLoadingFormulario(false);
      }
    };

    loadFormularioId();
  }, [sessionId, navigate]);

  // Atualizar states quando dados carregarem do banco
  useEffect(() => {
    if (savedData) {
      setVendedores(savedData.vendedores?.length ? savedData.vendedores : defaultData.vendedores);
      setCompradores(savedData.compradores?.length ? savedData.compradores : defaultData.compradores);
    }
  }, [savedData]);

  const adicionarPessoa = (papel: 'vendedor' | 'comprador') => {
    const novaPessoa: Pessoa = {
      id: Date.now().toString(),
      tipo: 'fisica',
      papel,
      dados: {}
    };

    if (papel === 'vendedor') {
      setVendedores([...vendedores, novaPessoa]);
    } else {
      setCompradores([...compradores, novaPessoa]);
    }
  };

  const removerPessoa = (id: string, papel: 'vendedor' | 'comprador') => {
    if (papel === 'vendedor' && vendedores.length === 1) {
      toast.error("É necessário pelo menos um vendedor");
      return;
    }
    if (papel === 'comprador' && compradores.length === 1) {
      toast.error("É necessário pelo menos um comprador");
      return;
    }

    if (papel === 'vendedor') {
      setVendedores(vendedores.filter(v => v.id !== id));
    } else {
      setCompradores(compradores.filter(c => c.id !== id));
    }
  };

  const atualizarTipoPessoa = (id: string, papel: 'vendedor' | 'comprador', tipo: 'fisica' | 'juridica') => {
    if (papel === 'vendedor') {
      setVendedores(vendedores.map(v =>
        v.id === id ? { ...v, tipo, dados: {} } : v
      ));
    } else {
      setCompradores(compradores.map(c =>
        c.id === id ? { ...c, tipo, dados: {} } : c
      ));
    }
  };

  const voltar = () => {
    sessionStorage.setItem('partes', JSON.stringify({ vendedores, compradores }));
    navigate(`/formulario/${sessionId}/imovel-pagamento`);
  };

  const prosseguir = async () => {
    // Validação bloqueante
    const todasPessoas = [...vendedores, ...compradores];
    const algumVazio = todasPessoas.some(p => !p.dados.nome && !p.dados.razaoSocial);

    if (algumVazio) {
      toast.error("Preencha os dados obrigatórios (Nome/Razão Social) de todas as partes.");
      return;
    }

    // Salvar no sessionStorage
    sessionStorage.setItem('partes', JSON.stringify({ vendedores, compradores }));

    // Salvar progresso automaticamente
    const { success } = await saveProgress();
    if (success) {
      toast.success("Dados salvos com sucesso!");
    }

    navigate(`/formulario/${sessionId}/detalhes-negocio`);
  };

  // Loading state
  if (loading || loadingFormulario) {
    return (
      <div className="min-h-screen bg-muted/30 py-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando formulário...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <div className="container max-w-6xl mx-auto px-4">
        <FormHeader
          title="Partes do Contrato"
          description="Etapa 3: Identificação de Vendedores e Compradores"
          currentStep={3}
          totalSteps={5}
          sessionId={sessionId}
        />

        {/* Vendedores */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-foreground mb-4">Vendedores</h2>

          <div className="space-y-4">
            {vendedores.map((vendedor, index) => (
              <Card key={vendedor.id} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Vendedor {index + 1}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Select
                        value={vendedor.tipo}
                        onValueChange={(value: 'fisica' | 'juridica') =>
                          atualizarTipoPessoa(vendedor.id, 'vendedor', value)
                        }
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fisica">Pessoa Física</SelectItem>
                          <SelectItem value="juridica">Pessoa Jurídica</SelectItem>
                        </SelectContent>
                      </Select>
                      {vendedores.length > 1 && (
                        <Button
                          variant="destructive"
                          size="icon"
                          onClick={() => removerPessoa(vendedor.id, 'vendedor')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {vendedor.tipo === 'fisica' ? (
                    <PessoaFisicaForm
                      dados={vendedor.dados}
                      onChange={(dados) => {
                        setVendedores(vendedores.map(v =>
                          v.id === vendedor.id ? { ...v, dados } : v
                        ));
                      }}
                    />
                  ) : (
                    <PessoaJuridicaForm
                      dados={vendedor.dados}
                      onChange={(dados) => {
                        setVendedores(vendedores.map(v =>
                          v.id === vendedor.id ? { ...v, dados } : v
                        ));
                      }}
                    />
                  )}

                  <Separator className="my-4" />

                  <div>
                    <h4 className="text-sm font-medium mb-3">Documentos do Vendedor</h4>
                    <DocumentUpload
                      sessionId={sessionId || ''}
                      category="vendedores"
                      entityId={vendedor.id}
                      formularioId={formularioId}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}

            <div className="flex justify-center pt-2">
              <Button onClick={() => adicionarPessoa('vendedor')} variant="outline" size="lg" className="gap-2">
                <Plus className="h-4 w-4" />
                Adicionar Vendedor
              </Button>
            </div>
          </div>
        </div>

        {/* Compradores */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-foreground mb-4">Compradores</h2>

          <div className="space-y-4">
            {compradores.map((comprador, index) => (
              <Card key={comprador.id} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      Comprador {index + 1}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Select
                        value={comprador.tipo}
                        onValueChange={(value: 'fisica' | 'juridica') =>
                          atualizarTipoPessoa(comprador.id, 'comprador', value)
                        }
                      >
                        <SelectTrigger className="w-[180px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="fisica">Pessoa Física</SelectItem>
                          <SelectItem value="juridica">Pessoa Jurídica</SelectItem>
                        </SelectContent>
                      </Select>
                      {compradores.length > 1 && (
                        <Button
                          variant="destructive"
                          size="icon"
                          onClick={() => removerPessoa(comprador.id, 'comprador')}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {comprador.tipo === 'fisica' ? (
                    <PessoaFisicaForm
                      dados={comprador.dados}
                      onChange={(dados) => {
                        setCompradores(compradores.map(c =>
                          c.id === comprador.id ? { ...c, dados } : c
                        ));
                      }}
                    />
                  ) : (
                    <PessoaJuridicaForm
                      dados={comprador.dados}
                      onChange={(dados) => {
                        setCompradores(compradores.map(c =>
                          c.id === comprador.id ? { ...c, dados } : c
                        ));
                      }}
                    />
                  )}

                  <Separator className="my-4" />

                  <div>
                    <h4 className="text-sm font-medium mb-3">Documentos do Comprador</h4>
                    <DocumentUpload
                      sessionId={sessionId || ''}
                      category="compradores"
                      entityId={comprador.id}
                      formularioId={formularioId}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}

            <div className="flex justify-center pt-2">
              <Button onClick={() => adicionarPessoa('comprador')} variant="outline" size="lg" className="gap-2">
                <Plus className="h-4 w-4" />
                Adicionar Comprador
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-between">
          <Button onClick={voltar} variant="outline" size="lg" className="gap-2">
            <ChevronLeft className="h-4 w-4" />
            Voltar
          </Button>
          <div className="flex gap-3">
            <SaveProgressButton />
            <Button onClick={prosseguir} size="lg" className="gap-2" disabled={isSaving}>
              {isSaving ? "Salvando..." : "Prosseguir para Detalhes"}
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Partes;
