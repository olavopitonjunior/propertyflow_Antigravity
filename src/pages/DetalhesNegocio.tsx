import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { FormHeader } from "@/components/FormHeader";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { InclusoPrecoForm } from "@/components/forms/InclusoPrecoForm";
import { OcupacaoForm } from "@/components/forms/OcupacaoForm";
import { EntregaPosseForm } from "@/components/forms/EntregaPosseForm";
import { CondominioForm } from "@/components/forms/CondominioForm";
import { ObservacoesForm } from "@/components/forms/ObservacoesForm";
import { SaveProgressButton } from "@/components/SaveProgressButton";
import { useAutoSave } from "@/hooks/useAutoSave";
import { useAutoSaveWithDebounce } from "@/hooks/useAutoSaveWithDebounce";
import { useFormData } from "@/hooks/useFormData";

const DetalhesNegocio = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams();

  // Valores padrão
  const defaultData = {
    inclusoNoPreco: '',
    ocupacaoAtual: '',
    contratoLocacao: '',
    entregaPosse: '',
    outroMomentoEntrega: '',
    situacaoCondominio: '',
    tipoVaga: '',
    quantidadeVagas: 0,
    vagaRegistroSeparado: { matricula: '', cartorio: '' },
    observacoes: ''
  };

  // Usar hook useFormData para carregar do banco primeiro
  const { data: savedData, loading } = useFormData(
    sessionId,
    'detalhesNegocio',
    defaultData
  );

  const [detalhes, setDetalhes] = useState(defaultData);
  const [formularioFinalizado, setFormularioFinalizado] = useState(false);

  const { saveProgress, isSaving } = useAutoSave();

  // Auto-save automático após 3 segundos de inatividade
  useAutoSaveWithDebounce(detalhes, 3000);

  // Atualizar state quando dados carregarem do banco
  useEffect(() => {
    if (savedData) {
      setDetalhes(savedData);
    }
  }, [savedData]);

  // Verificar se formulário está finalizado (Apenas visual, sem redirect)
  useEffect(() => {
    const verificarStatus = async () => {
      if (!sessionId) return;

      try {
        const { data, error } = await supabase
          .from('formularios')
          .select('status')
          .eq('session_id', sessionId)
          .single();

        if (error) {
          console.error("Erro ao verificar status:", error);
          return;
        }

        if (data?.status === 'finalizado') {
          setFormularioFinalizado(true);
          // Redirect removido
        }
      } catch (err) {
        console.error("Erro ao verificar status:", err);
      }
    };

    verificarStatus();
  }, [sessionId]);

  const handleChange = (field: string, value: any) => {
    setDetalhes(prev => ({ ...prev, [field]: value }));
  };

  const voltar = () => {
    sessionStorage.setItem('detalhesNegocio', JSON.stringify(detalhes));
    navigate(`/formulario/${sessionId}/partes`);
  };

  const prosseguir = async () => {
    sessionStorage.setItem('detalhesNegocio', JSON.stringify(detalhes));

    // Salvar progresso automaticamente
    const { success } = await saveProgress();
    if (success) {
      toast.success("Dados salvos com sucesso!");
    }

    navigate(`/formulario/${sessionId}/resumo`);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-muted/30 py-8 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg">Carregando dados salvos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <div className="container max-w-6xl mx-auto px-4">
        <FormHeader
          title="Detalhes do Negócio"
          description="Etapa 4: Cláusulas e Condições Gerais"
          currentStep={4}
          totalSteps={5}
          sessionId={sessionId}
        />

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Incluso no Preço</CardTitle>
            </CardHeader>
            <CardContent>
              <InclusoPrecoForm
                value={detalhes.inclusoNoPreco}
                onChange={(value) => handleChange('inclusoNoPreco', value)}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ocupação do Imóvel</CardTitle>
            </CardHeader>
            <CardContent>
              <OcupacaoForm
                ocupacaoAtual={detalhes.ocupacaoAtual}
                contratoLocacao={detalhes.contratoLocacao}
                onChange={handleChange}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Entrega da Posse</CardTitle>
            </CardHeader>
            <CardContent>
              <EntregaPosseForm
                entregaPosse={detalhes.entregaPosse}
                outroMomentoEntrega={detalhes.outroMomentoEntrega}
                onChange={handleChange}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Condomínio e Vagas</CardTitle>
            </CardHeader>
            <CardContent>
              <CondominioForm
                situacaoCondominio={detalhes.situacaoCondominio}
                tipoVaga={detalhes.tipoVaga}
                quantidadeVagas={detalhes.quantidadeVagas}
                vagaRegistroSeparado={detalhes.vagaRegistroSeparado}
                onChange={handleChange}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Observações Gerais</CardTitle>
            </CardHeader>
            <CardContent>
              <ObservacoesForm
                value={detalhes.observacoes}
                onChange={(value) => handleChange('observacoes', value)}
              />
            </CardContent>
          </Card>
        </div>

        <Separator className="my-8" />

        <div className="flex justify-between">
          <Button onClick={voltar} variant="outline" size="lg" className="gap-2">
            <ChevronLeft className="h-4 w-4" />
            Voltar
          </Button>
          <div className="flex gap-3">
            <SaveProgressButton />
            <Button onClick={prosseguir} size="lg" className="gap-2" disabled={isSaving}>
              {isSaving ? "Salvando..." : "Prosseguir para Resumo"}
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetalhesNegocio;
