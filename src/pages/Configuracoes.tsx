import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronLeft, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ClausulasPadraoCard } from "./ConfiguracoesClausulas";

const Configuracoes = () => {
  const navigate = useNavigate();
  const [emails, setEmails] = useState<string[]>([]);
  const [novoEmail, setNovoEmail] = useState("");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [clausulasPadrao, setClausulasPadrao] = useState({
    multaPenalMoratoria: 2.00,
    jurosMensaisAtraso: 1.00,
    prazoAtrasoRescisao: 30,
    multaCominatoriaDiaria: 100.00,
    multaPenalCompensatoria: 20.00,
    prazoMultaRescisoria: 10,
    baseCalculoMultaRescisoria: 'valor-contrato',
    atualizacaoMonetaria: 'IGPM',
    tipoForo: 'justica-publica'
  });
  const [camposObrigatorios, setCamposObrigatorios] = useState({
    imovel: {
      descricao: false,
      matricula: false,
      cartorio: false,
      cep: false,
      endereco: false,
      numero: false,
      bairro: false,
      cidade: false,
      estado: false,
      complemento: false,
    },
    statusPropriedade: {
      statusPropriedade: false,
      saldoDevedor: false,
    },
    debitos: {
      debitosImovel: false,
      debitosConsumo: false,
      outrosDebitos: false,
    },
    pagamento: {
      formaPagamento: false,
      valorTotal: false,
      sinalArras: false,
      recursosPropriosEscritura: false,
      fgts: false,
      cessaoCotaConsorcio: false,
      outrasFormas: false,
      alienacaoFiduciaria: false,
      parcelas: false,
    },
    comissao: {
      valorTotalComissao: false,
      quemPagaComissao: false,
      quandoPagaComissao: false,
    },
    partes: {
      vendedor: {
        nome: false,
        cpf: false,
        cnpj: false,
        rg: false,
        email: false,
        telefone: false,
        cep: false,
        endereco: false,
        dataNascimento: false,
        estadoCivil: false,
        profissao: false,
        nacionalidade: false,
      },
      comprador: {
        nome: false,
        cpf: false,
        cnpj: false,
        rg: false,
        email: false,
        telefone: false,
        cep: false,
        endereco: false,
        dataNascimento: false,
        estadoCivil: false,
        profissao: false,
        nacionalidade: false,
      },
    },
    detalhesNegocio: {
      inclusoNoPreco: false,
      ocupacaoAtual: false,
      entregaPosse: false,
      situacaoCondominio: false,
      tipoVaga: false,
      quantidadeVagas: false,
    },
  });

  useEffect(() => {
    carregarConfiguracoes();
  }, []);

  const carregarConfiguracoes = async () => {
    try {
      const { data, error } = await supabase
        .from("system_config")
        .select("*")
        .single();

      if (error) throw error;

      if (data) {
        setEmails(data.emails_notificacao || []);
        setWebhookUrl(data.webhook_url || "");
        
        // Carregar cláusulas padrão
        if (data.clausulas_padrao && typeof data.clausulas_padrao === 'object') {
          const clausulas = data.clausulas_padrao as any;
          setClausulasPadrao({
            multaPenalMoratoria: clausulas.multaPenalMoratoria || 2.00,
            jurosMensaisAtraso: clausulas.jurosMensaisAtraso || 1.00,
            prazoAtrasoRescisao: clausulas.prazoAtrasoRescisao || 30,
            multaCominatoriaDiaria: clausulas.multaCominatoriaDiaria || 100.00,
            multaPenalCompensatoria: clausulas.multaPenalCompensatoria || 20.00,
            prazoMultaRescisoria: clausulas.prazoMultaRescisoria || 10,
            baseCalculoMultaRescisoria: clausulas.baseCalculoMultaRescisoria || 'valor-contrato',
            atualizacaoMonetaria: clausulas.atualizacaoMonetaria || 'IGPM',
            tipoForo: clausulas.tipoForo || 'justica-publica'
          });
        }
        
        // Garantir estrutura completa de campos obrigatórios
        if (data.campos_obrigatorios && typeof data.campos_obrigatorios === 'object') {
          const loadedConfig = data.campos_obrigatorios as any;
          setCamposObrigatorios({
            imovel: {
              descricao: loadedConfig?.imovel?.descricao || false,
              matricula: loadedConfig?.imovel?.matricula || false,
              cartorio: loadedConfig?.imovel?.cartorio || false,
              cep: loadedConfig?.imovel?.cep || false,
              endereco: loadedConfig?.imovel?.endereco || false,
              numero: loadedConfig?.imovel?.numero || false,
              bairro: loadedConfig?.imovel?.bairro || false,
              cidade: loadedConfig?.imovel?.cidade || false,
              estado: loadedConfig?.imovel?.estado || false,
              complemento: loadedConfig?.imovel?.complemento || false,
            },
            statusPropriedade: {
              statusPropriedade: loadedConfig?.statusPropriedade?.statusPropriedade || false,
              saldoDevedor: loadedConfig?.statusPropriedade?.saldoDevedor || false,
            },
            debitos: {
              debitosImovel: loadedConfig?.debitos?.debitosImovel || false,
              debitosConsumo: loadedConfig?.debitos?.debitosConsumo || false,
              outrosDebitos: loadedConfig?.debitos?.outrosDebitos || false,
            },
            pagamento: {
              formaPagamento: loadedConfig?.pagamento?.formaPagamento || false,
              valorTotal: loadedConfig?.pagamento?.valorTotal || false,
              sinalArras: loadedConfig?.pagamento?.sinalArras || false,
              recursosPropriosEscritura: loadedConfig?.pagamento?.recursosPropriosEscritura || false,
              fgts: loadedConfig?.pagamento?.fgts || false,
              cessaoCotaConsorcio: loadedConfig?.pagamento?.cessaoCotaConsorcio || false,
              outrasFormas: loadedConfig?.pagamento?.outrasFormas || false,
              alienacaoFiduciaria: loadedConfig?.pagamento?.alienacaoFiduciaria || false,
              parcelas: loadedConfig?.pagamento?.parcelas || false,
            },
            comissao: {
              valorTotalComissao: loadedConfig?.comissao?.valorTotalComissao || false,
              quemPagaComissao: loadedConfig?.comissao?.quemPagaComissao || false,
              quandoPagaComissao: loadedConfig?.comissao?.quandoPagaComissao || false,
            },
            partes: {
              vendedor: {
                nome: loadedConfig?.partes?.vendedor?.nome || false,
                cpf: loadedConfig?.partes?.vendedor?.cpf || false,
                cnpj: loadedConfig?.partes?.vendedor?.cnpj || false,
                rg: loadedConfig?.partes?.vendedor?.rg || false,
                email: loadedConfig?.partes?.vendedor?.email || false,
                telefone: loadedConfig?.partes?.vendedor?.telefone || false,
                cep: loadedConfig?.partes?.vendedor?.cep || false,
                endereco: loadedConfig?.partes?.vendedor?.endereco || false,
                dataNascimento: loadedConfig?.partes?.vendedor?.dataNascimento || false,
                estadoCivil: loadedConfig?.partes?.vendedor?.estadoCivil || false,
                profissao: loadedConfig?.partes?.vendedor?.profissao || false,
                nacionalidade: loadedConfig?.partes?.vendedor?.nacionalidade || false,
              },
              comprador: {
                nome: loadedConfig?.partes?.comprador?.nome || false,
                cpf: loadedConfig?.partes?.comprador?.cpf || false,
                cnpj: loadedConfig?.partes?.comprador?.cnpj || false,
                rg: loadedConfig?.partes?.comprador?.rg || false,
                email: loadedConfig?.partes?.comprador?.email || false,
                telefone: loadedConfig?.partes?.comprador?.telefone || false,
                cep: loadedConfig?.partes?.comprador?.cep || false,
                endereco: loadedConfig?.partes?.comprador?.endereco || false,
                dataNascimento: loadedConfig?.partes?.comprador?.dataNascimento || false,
                estadoCivil: loadedConfig?.partes?.comprador?.estadoCivil || false,
                profissao: loadedConfig?.partes?.comprador?.profissao || false,
                nacionalidade: loadedConfig?.partes?.comprador?.nacionalidade || false,
              },
            },
            detalhesNegocio: {
              inclusoNoPreco: loadedConfig?.detalhesNegocio?.inclusoNoPreco || false,
              ocupacaoAtual: loadedConfig?.detalhesNegocio?.ocupacaoAtual || false,
              entregaPosse: loadedConfig?.detalhesNegocio?.entregaPosse || false,
              situacaoCondominio: loadedConfig?.detalhesNegocio?.situacaoCondominio || false,
              tipoVaga: loadedConfig?.detalhesNegocio?.tipoVaga || false,
              quantidadeVagas: loadedConfig?.detalhesNegocio?.quantidadeVagas || false,
            },
          });
        }
      }
    } catch (error) {
      console.error("Erro ao carregar configurações:", error);
    }
  };

  const adicionarEmail = () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(novoEmail)) {
      toast.error("Digite um email válido");
      return;
    }

    if (emails.includes(novoEmail)) {
      toast.error("Email já adicionado");
      return;
    }

    setEmails([...emails, novoEmail]);
    setNovoEmail("");
  };

  const removerEmail = (email: string) => {
    setEmails(emails.filter((e) => e !== email));
  };

  const salvarConfiguracoes = async () => {
    try {
      const { error } = await supabase
        .from("system_config")
        .update({
          emails_notificacao: emails,
          webhook_url: webhookUrl,
          campos_obrigatorios: camposObrigatorios,
          clausulas_padrao: clausulasPadrao,
        })
        .eq('id', '00000000-0000-0000-0000-000000000001');

      if (error) throw error;

      toast.success("Configurações salvas com sucesso!");
    } catch (error: any) {
      console.error("Erro ao salvar configurações:", error);
      toast.error("Erro ao salvar configurações: " + error.message);
    }
  };

  const handleCampoObrigatorio = (caminho: string[], value: boolean) => {
    setCamposObrigatorios((prev: any) => {
      const newConfig = { ...prev };
      let current = newConfig;
      
      for (let i = 0; i < caminho.length - 1; i++) {
        current[caminho[i]] = { ...current[caminho[i]] };
        current = current[caminho[i]];
      }
      
      current[caminho[caminho.length - 1]] = value;
      return newConfig;
    });
  };

  const handleClausulaChange = (field: string, value: any) => {
    setClausulasPadrao(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <div className="container max-w-4xl mx-auto px-4">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-3xl font-bold">Configurações do Sistema</h1>
        </div>

        <div className="space-y-6">
          {/* Emails de Notificação */}
          <Card>
            <CardHeader>
              <CardTitle>Emails de Notificação</CardTitle>
              <CardDescription>
                Estes emails receberão uma notificação quando um formulário for enviado
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  type="email"
                  placeholder="email@exemplo.com"
                  value={novoEmail}
                  onChange={(e) => setNovoEmail(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && adicionarEmail()}
                />
                <Button onClick={adicionarEmail}>
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar
                </Button>
              </div>

              <div className="space-y-2">
                {emails.map((email) => (
                  <div
                    key={email}
                    className="flex items-center justify-between p-3 bg-muted rounded-lg"
                  >
                    <span>{email}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removerEmail(email)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                {emails.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhum email configurado
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Webhook URL */}
          <Card>
            <CardHeader>
              <CardTitle>Integração via Webhook</CardTitle>
              <CardDescription>
                URL que receberá os dados do formulário quando finalizado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Input
                type="url"
                placeholder="https://seu-servidor.com/webhook"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
              />
            </CardContent>
          </Card>

          {/* Campos Obrigatórios */}
          <Card>
            <CardHeader>
              <CardTitle>Campos Obrigatórios</CardTitle>
              <CardDescription>
                Selecione quais campos devem ser obrigatórios no formulário
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Imóvel */}
              <div>
                <h3 className="font-semibold mb-3">Imóvel</h3>
                <div className="space-y-2 ml-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="imovel-descricao"
                      checked={camposObrigatorios.imovel.descricao}
                      onCheckedChange={(checked) =>
                        handleCampoObrigatorio(["imovel", "descricao"], checked as boolean)
                      }
                    />
                    <label htmlFor="imovel-descricao" className="text-sm">
                      Descrição do Imóvel
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="imovel-matricula"
                      checked={camposObrigatorios.imovel.matricula}
                      onCheckedChange={(checked) =>
                        handleCampoObrigatorio(["imovel", "matricula"], checked as boolean)
                      }
                    />
                    <label htmlFor="imovel-matricula" className="text-sm">
                      Matrícula
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="imovel-cep"
                      checked={camposObrigatorios.imovel.cep}
                      onCheckedChange={(checked) =>
                        handleCampoObrigatorio(["imovel", "cep"], checked as boolean)
                      }
                    />
                    <label htmlFor="imovel-cep" className="text-sm">
                      CEP
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="imovel-endereco"
                      checked={camposObrigatorios.imovel.endereco}
                      onCheckedChange={(checked) =>
                        handleCampoObrigatorio(["imovel", "endereco"], checked as boolean)
                      }
                    />
                    <label htmlFor="imovel-endereco" className="text-sm">
                      Endereço
                    </label>
                  </div>
                </div>
              </div>

              {/* Pagamento */}
              <div>
                <h3 className="font-semibold mb-3">Pagamento</h3>
                <div className="space-y-2 ml-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="pagamento-valorTotal"
                      checked={camposObrigatorios.pagamento.valorTotal}
                      onCheckedChange={(checked) =>
                        handleCampoObrigatorio(["pagamento", "valorTotal"], checked as boolean)
                      }
                    />
                    <label htmlFor="pagamento-valorTotal" className="text-sm">
                      Valor Total
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="pagamento-formaPagamento"
                      checked={camposObrigatorios.pagamento.formaPagamento}
                      onCheckedChange={(checked) =>
                        handleCampoObrigatorio(["pagamento", "formaPagamento"], checked as boolean)
                      }
                    />
                    <label htmlFor="pagamento-formaPagamento" className="text-sm">
                      Forma de Pagamento
                    </label>
                  </div>
                </div>
              </div>

              {/* Vendedor */}
              <div>
                <h3 className="font-semibold mb-3">Vendedor</h3>
                <div className="space-y-2 ml-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="vendedor-nome"
                      checked={camposObrigatorios.partes.vendedor.nome}
                      onCheckedChange={(checked) =>
                        handleCampoObrigatorio(["partes", "vendedor", "nome"], checked as boolean)
                      }
                    />
                    <label htmlFor="vendedor-nome" className="text-sm">
                      Nome
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="vendedor-cpf"
                      checked={camposObrigatorios.partes.vendedor.cpf}
                      onCheckedChange={(checked) =>
                        handleCampoObrigatorio(["partes", "vendedor", "cpf"], checked as boolean)
                      }
                    />
                    <label htmlFor="vendedor-cpf" className="text-sm">
                      CPF/CNPJ
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="vendedor-email"
                      checked={camposObrigatorios.partes.vendedor.email}
                      onCheckedChange={(checked) =>
                        handleCampoObrigatorio(["partes", "vendedor", "email"], checked as boolean)
                      }
                    />
                    <label htmlFor="vendedor-email" className="text-sm">
                      Email
                    </label>
                  </div>
                </div>
              </div>

              {/* Comprador */}
              <div>
                <h3 className="font-semibold mb-3">Comprador</h3>
                <div className="space-y-2 ml-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="comprador-nome"
                      checked={camposObrigatorios.partes.comprador.nome}
                      onCheckedChange={(checked) =>
                        handleCampoObrigatorio(["partes", "comprador", "nome"], checked as boolean)
                      }
                    />
                    <label htmlFor="comprador-nome" className="text-sm">
                      Nome
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="comprador-cpf"
                      checked={camposObrigatorios.partes.comprador.cpf}
                      onCheckedChange={(checked) =>
                        handleCampoObrigatorio(["partes", "comprador", "cpf"], checked as boolean)
                      }
                    />
                    <label htmlFor="comprador-cpf" className="text-sm">
                      CPF/CNPJ
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="comprador-email"
                      checked={camposObrigatorios.partes.comprador.email}
                      onCheckedChange={(checked) =>
                        handleCampoObrigatorio(["partes", "comprador", "email"], checked as boolean)
                      }
                    />
                    <label htmlFor="comprador-email" className="text-sm">
                      Email
                    </label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <ClausulasPadraoCard
            clausulasPadrao={clausulasPadrao}
            onChange={handleClausulaChange}
          />

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => navigate("/dashboard")}>
              Cancelar
            </Button>
            <Button onClick={salvarConfiguracoes}>Salvar Configurações</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Configuracoes;