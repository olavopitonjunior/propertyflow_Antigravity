import { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { FormHeader } from "@/components/FormHeader";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft, Plus } from "lucide-react";
import { toast } from "sonner";
import { ImovelForm } from "@/components/forms/ImovelForm";
import { StatusPropriedadeForm } from "@/components/forms/StatusPropriedadeForm";
import { DebitosForm } from "@/components/forms/DebitosForm";
import { PagamentoForm } from "@/components/forms/PagamentoForm";
import { ComissaoForm } from "@/components/forms/ComissaoForm";
import { SaveProgressButton } from "@/components/SaveProgressButton";
import { DocumentUpload } from "@/components/DocumentUpload";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { useAutoSave } from "@/hooks/useAutoSave";
import { useAutoSaveWithDebounce } from "@/hooks/useAutoSaveWithDebounce";
import { useFormData } from "@/hooks/useFormData";

const ImovelPagamento = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams();

  // Valores padrão
  const defaultData = {
    imoveis: [
      {
        id: `imovel-${Date.now()}`,
        cep: "",
        endereco: "",
        numero: "",
        complemento: "",
        bairro: "",
        cidade: "",
        estado: "",
        matricula: "",
        contribuinte: "",
        cartorio: "",
        descricao: "",
      },
    ],
    statusPropriedade: {
      statusPropriedade: "",
      outroStatusDescricao: "",
      saldoDevedor: "",
    },
    debitos: {
      debitosImovel: [
        { tipo: "IPTU", selecionado: false, valor: "", especificacao: "" },
        { tipo: "Condomínio", selecionado: false, valor: "", especificacao: "" },
        { tipo: "Outros", selecionado: false, valor: "", especificacao: "" },
      ],
      debitosConsumo: [
        { tipo: "Água", selecionado: false, valor: "", especificacao: "" },
        { tipo: "Luz", selecionado: false, valor: "", especificacao: "" },
        { tipo: "Gás", selecionado: false, valor: "", especificacao: "" },
        { tipo: "Outros", selecionado: false, valor: "", especificacao: "" },
      ],
      outrosDebitos: "",
    },
    pagamento: {
      formaPagamento: "sem-financiamento",
      valorTotal: "",
      sinalArras: "",
      recursosPropriosEscritura: "",
      fgts: "",
      cessaoCotaConsorcio: "",
      cessaoConsorcioDescricao: "",
      outrasFormas: "",
      outrasFormasDescricao: "",
      alienacaoFiduciaria: "",
      parcelas: [],
    },
    comissao: {
      valorTotalComissao: "",
      comissaoPercentual: "0.00",
      quemPagaComissao: "",
      outroQuemPaga: "",
      quandoPagaComissao: "",
      outroQuandoPaga: "",
    },
  };

  // Usar hook useFormData para carregar do banco primeiro
  const { data: savedData, loading } = useFormData(
    sessionId,
    'imovelPagamento',
    defaultData
  );

  const [imoveis, setImoveis] = useState(defaultData.imoveis);
  const [statusPropriedade, setStatusPropriedade] = useState(defaultData.statusPropriedade);
  const [debitos, setDebitos] = useState(defaultData.debitos);
  const [pagamento, setPagamento] = useState(defaultData.pagamento);
  const [comissao, setComissao] = useState(defaultData.comissao);
  const [formularioId, setFormularioId] = useState<string | null>(null);
  const [loadingFormulario, setLoadingFormulario] = useState(true);
  const [formularioFinalizado, setFormularioFinalizado] = useState(false);

  const { saveProgress, isSaving } = useAutoSave();

  // Auto-save automático após 3 segundos de inatividade
  useAutoSaveWithDebounce({ imoveis, statusPropriedade, debitos, pagamento, comissao }, 3000);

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
      setImoveis(savedData.imoveis?.length ? savedData.imoveis : defaultData.imoveis);
      setStatusPropriedade({ ...defaultData.statusPropriedade, ...savedData.statusPropriedade });

      // Deep merge para débitos para garantir que a estrutura de arrays exista
      setDebitos({
        ...defaultData.debitos,
        ...savedData.debitos,
        debitosImovel: savedData.debitos?.debitosImovel?.length ? savedData.debitos.debitosImovel : defaultData.debitos.debitosImovel,
        debitosConsumo: savedData.debitos?.debitosConsumo?.length ? savedData.debitos.debitosConsumo : defaultData.debitos.debitosConsumo,
      });

      setPagamento({ ...defaultData.pagamento, ...savedData.pagamento });
      setComissao({ ...defaultData.comissao, ...savedData.comissao });
    }
  }, [savedData]);

  const valoresConferem = useMemo(() => {
    const valores = [
      parseFloat(pagamento.sinalArras) || 0,
      parseFloat(pagamento.recursosPropriosEscritura) || 0,
      parseFloat(pagamento.fgts) || 0,
      parseFloat(pagamento.cessaoCotaConsorcio) || 0,
      parseFloat(pagamento.outrasFormas) || 0,
      parseFloat(pagamento.alienacaoFiduciaria) || 0,
      ...(pagamento.parcelas || []).map((p: any) => parseFloat(p.valor) || 0),
    ];
    const totalComposicao = valores.reduce((acc, val) => acc + val, 0);
    const valorTotal = parseFloat(pagamento.valorTotal) || 0;
    return Math.abs(valorTotal - totalComposicao) < 0.01;
  }, [pagamento]);

  const addImovel = () => {
    setImoveis([
      ...imoveis,
      {
        id: `imovel-${Date.now()}`,
        cep: "",
        endereco: "",
        numero: "",
        complemento: "",
        bairro: "",
        cidade: "",
        estado: "",
        matricula: "",
        contribuinte: "",
        cartorio: "",
        descricao: "",
      },
    ]);
  };

  const removeImovel = (index: number) => {
    if (imoveis.length > 1) {
      setImoveis(imoveis.filter((_, i) => i !== index));
    }
  };

  const updateImovel = (index: number, data: any) => {
    const newImoveis = [...imoveis];
    newImoveis[index] = data;
    setImoveis(newImoveis);
  };

  const voltar = () => {
    sessionStorage.setItem("imovelPagamento", JSON.stringify({ imoveis, statusPropriedade, debitos, pagamento, comissao }));
    navigate(`/formulario/${sessionId}`);
  };

  const prosseguir = async () => {
    // Validação bloqueante
    if (imoveis?.[0] && (!imoveis[0].cep || !imoveis[0].endereco || !imoveis[0].matricula)) {
      toast.error("Preencha os campos obrigatórios do imóvel (CEP, Endereço, Matrícula).");
      return;
    }

    if (!pagamento.valorTotal) {
      toast.error("O valor total da transação é obrigatório.");
      return;
    }

    if (!valoresConferem && pagamento.valorTotal) {
      toast.error("Os valores da composição não conferem com o valor total. Ajuste os valores.");
      return;
    }

    const data = {
      imoveis,
      statusPropriedade,
      debitos,
      pagamento,
      comissao,
    };

    sessionStorage.setItem("imovelPagamento", JSON.stringify(data));

    // Salvar progresso automaticamente
    const { success } = await saveProgress();
    if (success) {
      toast.success("Dados salvos com sucesso!");
    }

    navigate(`/formulario/${sessionId}/partes`);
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
          title="Imóvel e Pagamento"
          description="Etapa 2: Dados do Imóvel, Débitos e Forma de Pagamento"
          currentStep={2}
          totalSteps={5}
          sessionId={sessionId}
        />

        <div className="space-y-6 mb-8">
          <h2 className="text-xl font-semibold">Dados dos Imóveis</h2>

          {imoveis.map((imovel, index) => (
            <Card key={imovel.id || index}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Imóvel {index + 1}</CardTitle>
                  {imoveis.length > 1 && (
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => removeImovel(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <ImovelForm
                  data={imovel}
                  onChange={(data) => updateImovel(index, data)}
                  onRemove={() => removeImovel(index)}
                  showRemove={false}
                  index={index}
                />

                <Separator className="my-4" />

                <div>
                  <h4 className="text-sm font-medium mb-3">Documentos do Imóvel</h4>
                  <DocumentUpload
                    sessionId={sessionId || ''}
                    category="imoveis"
                    entityId={imovel.id || `imovel-${index}`}
                    formularioId={formularioId}
                  />
                </div>
              </CardContent>
            </Card>
          ))}

          <div className="flex justify-center">
            <Button onClick={addImovel} variant="outline" size="lg" className="gap-2">
              <Plus className="h-4 w-4" />
              Adicionar Mais Imóveis
            </Button>
          </div>

          <StatusPropriedadeForm
            data={statusPropriedade}
            onChange={setStatusPropriedade}
          />

          <DebitosForm data={debitos} onChange={setDebitos} />

          <PagamentoForm data={pagamento} onChange={setPagamento} />

          <ComissaoForm
            data={comissao}
            onChange={setComissao}
            valorTotal={pagamento.valorTotal}
          />
        </div>

        <div className="flex justify-between">
          <Button onClick={voltar} variant="outline" size="lg" className="gap-2">
            <ChevronLeft className="h-4 w-4" />
            Voltar
          </Button>
          <div className="flex gap-3">
            <SaveProgressButton />
            <Button
              onClick={prosseguir}
              size="lg"
              className="gap-2"
              disabled={isSaving}
            >
              {isSaving ? "Salvando..." : "Prosseguir para Partes"}
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImovelPagamento;
