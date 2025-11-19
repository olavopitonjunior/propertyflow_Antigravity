import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FormHeader } from "@/components/FormHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ChevronLeft, FileText, Download, File, Home } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import JSZip from "jszip";
import { exportToPDF, exportToDOCX } from "@/lib/exporters";
import { Badge } from "@/components/ui/badge";

const Resumo = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams();
  const [dadosCompletos, setDadosCompletos] = useState<any>(null);
  const [documentos, setDocumentos] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [formularioFinalizado, setFormularioFinalizado] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    loadData();
    loadDocumentos();
    checkAuthentication();
  }, [sessionId]);

  const loadData = async () => {
    // Primeiro tentar buscar do banco de dados
    if (sessionId) {
      try {
        const { data, error } = await supabase
          .from("formularios")
          .select("dados_completos, usuario_nome, usuario_email, usuario_telefone, status")
          .eq("session_id", sessionId)
          .single();

        if (!error && data?.dados_completos) {
          // Verificar se formulário já foi finalizado
          setFormularioFinalizado(data.status === "finalizado");
          
          const dadosDb = data.dados_completos as any;
          
          console.log("📊 Dados carregados do banco:", dadosDb);
          
          // Mapear estrutura flat do banco para estrutura nested da UI
          // Garantir que todos os campos sejam preservados
          setDadosCompletos({
            corretor: {
              nome: data.usuario_nome,
              email: data.usuario_email,
              telefone: data.usuario_telefone,
              ...dadosDb.corretor,
            },
            imovelPagamento: {
              imoveis: dadosDb.imoveis || [],
              statusPropriedade: dadosDb.statusPropriedade || {},
              debitos: dadosDb.debitos || {
                debitosImovel: [],
                debitosConsumo: [],
                outrosDebitos: ""
              },
              pagamento: dadosDb.pagamento || {},
              comissao: dadosDb.comissao || {}
            },
            partes: {
              vendedores: dadosDb.vendedores || [],
              compradores: dadosDb.compradores || []
            },
            detalhesNegocio: dadosDb.contrato || dadosDb.detalhesNegocio || {},
          });
          return;
        }
      } catch (error) {
        console.error("❌ Erro ao buscar dados do banco:", error);
      }
    }

    // Fallback: buscar do sessionStorage
    const usuario = JSON.parse(sessionStorage.getItem('usuario') || '{}');
    const imovelPagamento = JSON.parse(sessionStorage.getItem('imovelPagamento') || '{}');
    const partes = JSON.parse(sessionStorage.getItem('partes') || '{}');
    const detalhesNegocio = JSON.parse(sessionStorage.getItem('detalhesNegocio') || '{}');

    setDadosCompletos({
      corretor: usuario.corretor || {},
      imovelPagamento,
      partes,
      detalhesNegocio
    });
  };

  const loadDocumentos = async () => {
    if (!sessionId) return;
    
    setLoadingDocs(true);
    try {
      // 1. Buscar formulario_id pelo sessionId
      const { data: formulario, error: formError } = await supabase
        .from("formularios")
        .select("id")
        .eq("session_id", sessionId)
        .single();

      if (formError || !formulario) {
        console.error("Formulário não encontrado:", formError);
        return;
      }

      console.log("📄 Buscando documentos para formulario_id:", formulario.id);

      // 2. Buscar documentos por formulario_id
      const { data: docs, error } = await supabase
        .from("documentos")
        .select("*")
        .eq("formulario_id", formulario.id);

      if (error) throw error;

      console.log("📄 Documentos encontrados:", docs?.length || 0);

      if (docs && docs.length > 0) {
        // Gerar URLs assinadas (bucket é privado)
        const docsComUrl = await Promise.all(
          docs.map(async (doc) => {
            const { data: urlData } = await supabase.storage
              .from("formulario-docs")
              .createSignedUrl(doc.storage_path, 3600); // 1 hora

            return {
              name: doc.nome_arquivo,
              url: urlData?.signedUrl || '',
              path: doc.storage_path,
              categoria: doc.categoria,
              tipo: doc.tipo_documento,
            };
          })
        );

        setDocumentos(docsComUrl);
      }
    } catch (error) {
      console.error("Erro ao carregar documentos:", error);
      toast.error("Erro ao carregar documentos");
    } finally {
      setLoadingDocs(false);
    }
  };

  const voltar = () => {
    navigate(`/formulario/${sessionId}/detalhes-negocio`);
  };

  const exportarPDF = async () => {
    if (!dadosCompletos || !sessionId) return;
    
    try {
      toast.info("Gerando PDF...");
      await exportToPDF({ ...dadosCompletos, documentos }, sessionId);
      toast.success("PDF exportado com sucesso!");
    } catch (error) {
      console.error("Erro ao exportar PDF:", error);
      toast.error("Erro ao exportar PDF. Tente novamente.");
    }
  };

  const exportarDOCX = async () => {
    if (!dadosCompletos || !sessionId) return;
    
    try {
      toast.info("Gerando DOCX...");
      await exportToDOCX({ ...dadosCompletos, documentos }, sessionId);
      toast.success("DOCX exportado com sucesso!");
    } catch (error) {
      console.error("Erro ao exportar DOCX:", error);
      toast.error("Erro ao exportar DOCX. Tente novamente.");
    }
  };

  const baixarDocumento = async (url: string, nome: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = nome;
      link.click();
      URL.revokeObjectURL(link.href);
      toast.success("Download iniciado!");
    } catch (error) {
      console.error("Erro ao baixar documento:", error);
      toast.error("Erro ao baixar documento.");
    }
  };

  const baixarTodosDocumentos = async () => {
    if (documentos.length === 0) {
      toast.error("Nenhum documento para baixar.");
      return;
    }

    try {
      toast.info("Preparando arquivo ZIP...");
      const zip = new JSZip();

      // Adicionar cada documento ao ZIP usando o path correto
      await Promise.all(
        documentos.map(async (doc) => {
          try {
            const response = await fetch(doc.url);
            const blob = await response.blob();
            // Usar nome original do arquivo
            zip.file(doc.name, blob);
          } catch (err) {
            console.error(`Erro ao adicionar ${doc.name}:`, err);
          }
        })
      );

      // Gerar e baixar o ZIP
      const zipBlob = await zip.generateAsync({ type: "blob" });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(zipBlob);
      link.download = `documentos_${sessionId}.zip`;
      link.click();
      URL.revokeObjectURL(link.href);

      toast.success("Todos os documentos foram baixados!");
    } catch (error) {
      console.error("Erro ao baixar documentos:", error);
      toast.error("Erro ao baixar documentos.");
    }
  };

  const checkAuthentication = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setIsAuthenticated(!!session);
  };

  const gerarContratoFinal = async () => {
    // Verificar se já foi finalizado
    if (formularioFinalizado) {
      toast.warning("Esta venda já foi enviada anteriormente.");
      return;
    }
    
    if (!dadosCompletos || !sessionId) return;
    
    try {
      toast.info("Processando contrato...");
      
      const { error } = await supabase.functions.invoke("finalize-form", {
        body: {
          sessionId: sessionId
        },
      });

      if (error) {
        toast.error("Erro ao processar o contrato. Tente novamente.");
        console.error("Erro:", error);
        return;
      }

      // Atualizar estado local
      setFormularioFinalizado(true);

      toast.success("Contrato enviado com sucesso!");
      
      // Redirecionar para página de confirmação
      navigate(`/formulario/${sessionId}/confirmacao`);
    } catch (error) {
      console.error("Erro ao gerar contrato:", error);
      toast.error("Erro ao processar o contrato. Tente novamente.");
    }
  };

  if (!dadosCompletos) {
    return <div>Carregando...</div>;
  }

  const { corretor, imovelPagamento, partes, detalhesNegocio } = dadosCompletos;

  return (
    <div className="min-h-screen bg-muted/30 py-4 sm:py-8">
      <div className="container max-w-6xl mx-auto px-3 sm:px-4">
        <div className="space-y-4 sm:space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <FormHeader
              title="Resumo do Contrato"
              description="Etapa 5: Revisão e Exportação"
              currentStep={5}
              totalSteps={5}
              sessionId={sessionId}
            />
            
            {/* Botão Voltar ao Dashboard - Apenas para usuários autenticados */}
            {isAuthenticated && (
              <Button 
                onClick={() => navigate('/dashboard')}
                variant="outline"
                size="default"
                className="gap-2"
              >
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">Voltar ao Dashboard</span>
                <span className="sm:hidden">Dashboard</span>
              </Button>
            )}
          </div>
          
          {/* Badge de status finalizado */}
          {formularioFinalizado && (
            <Badge variant="secondary" className="text-sm px-3 py-1 w-fit">
              ✓ Venda Finalizada
            </Badge>
          )}
        </div>

        <div className="space-y-4 sm:space-y-6 mt-6">
          {/* Dados do Corretor */}
          {corretor && (corretor.nome || corretor.creci || corretor.cpf) && (
            <Card>
              <CardHeader>
                <CardTitle>Dados do Corretor</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-1 sm:grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  <div className="md:col-span-2">
                    <dt className="text-sm font-medium text-muted-foreground">Nome</dt>
                    <dd className="mt-1 text-sm">{corretor.nome || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Email</dt>
                    <dd className="mt-1 text-sm">{corretor.email || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Telefone</dt>
                    <dd className="mt-1 text-sm">{corretor.telefone || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">CPF</dt>
                    <dd className="mt-1 text-sm">{corretor.cpf || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">CRECI</dt>
                    <dd className="mt-1 text-sm">{corretor.creci || '-'}</dd>
                  </div>
                  {(corretor.banco || corretor.agencia || corretor.contaCorrente) && (
                    <>
                      <div className="md:col-span-2">
                        <Separator className="my-2" />
                        <h4 className="font-medium mt-3 mb-2">Dados Bancários</h4>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Banco</dt>
                        <dd className="mt-1 text-sm">{corretor.banco || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Agência</dt>
                        <dd className="mt-1 text-sm">{corretor.agencia || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Conta Corrente</dt>
                        <dd className="mt-1 text-sm">
                          {corretor.contaCorrente ? `${corretor.contaCorrente}-${corretor.digito}` : '-'}
                        </dd>
                      </div>
                      {corretor.pix && (
                        <div>
                          <dt className="text-sm font-medium text-muted-foreground">PIX</dt>
                          <dd className="mt-1 text-sm">{corretor.pix}</dd>
                        </div>
                      )}
                    </>
                  )}
                </dl>
              </CardContent>
            </Card>
          )}

          {/* Imóveis - Completo */}
          <Card>
            <CardHeader>
              <CardTitle>Imóveis ({imovelPagamento.imoveis?.length || 0})</CardTitle>
            </CardHeader>
            <CardContent>
              {imovelPagamento.imoveis?.map((imovel: any, idx: number) => (
                <div key={idx} className="mb-6 last:mb-0">
                  {idx > 0 && <Separator className="my-4" />}
                  <h4 className="font-medium mb-3">Imóvel {idx + 1}</h4>
                  <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Descrição</dt>
                      <dd className="mt-1 text-sm">{imovel.descricao || '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Matrícula</dt>
                      <dd className="mt-1 text-sm">{imovel.matricula || '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Cartório</dt>
                      <dd className="mt-1 text-sm">
                        {imovel.cartorio ? `${imovel.cartorio}º Registro de Imóveis` : '-'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Contribuinte</dt>
                      <dd className="mt-1 text-sm">{imovel.contribuinte || '-'}</dd>
                    </div>
                    <div className="md:col-span-2">
                      <Separator className="my-3" />
                      <h5 className="font-medium mb-2">Endereço Completo</h5>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">CEP</dt>
                      <dd className="mt-1 text-sm">{imovel.cep || '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Logradouro</dt>
                      <dd className="mt-1 text-sm">{imovel.endereco || '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Número</dt>
                      <dd className="mt-1 text-sm">{imovel.numero || '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Complemento</dt>
                      <dd className="mt-1 text-sm">{imovel.complemento || 'Não informado'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Bairro</dt>
                      <dd className="mt-1 text-sm">{imovel.bairro || '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Cidade/Estado</dt>
                      <dd className="mt-1 text-sm">{imovel.cidade || '-'}/{imovel.estado || '-'}</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Status da Propriedade */}
          {imovelPagamento.statusPropriedade && (
            <Card>
              <CardHeader>
                <CardTitle>Status da Propriedade</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Situação</dt>
                    <dd className="mt-1 text-sm">{imovelPagamento.statusPropriedade.statusPropriedade || '-'}</dd>
                  </div>
                  {imovelPagamento.statusPropriedade.statusPropriedade === 'financiado-saldo' && (
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Saldo Devedor</dt>
                      <dd className="mt-1 text-sm">
                        {imovelPagamento.statusPropriedade.saldoDevedor 
                          ? `R$ ${parseFloat(imovelPagamento.statusPropriedade.saldoDevedor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                          : '-'}
                      </dd>
                    </div>
                  )}
                  {imovelPagamento.statusPropriedade.statusPropriedade === 'outra-situacao' && (
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Descrição da Situação</dt>
                      <dd className="mt-1 text-sm">{imovelPagamento.statusPropriedade.outroStatusDescricao || 'Não informado'}</dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>
          )}

          {/* Débitos */}
          {(imovelPagamento.debitos?.debitosImovel?.some((d: any) => d.selecionado) || 
            imovelPagamento.debitos?.debitosConsumo?.some((d: any) => d.selecionado) ||
            imovelPagamento.debitos?.outrosDebitos) && (
            <Card>
              <CardHeader>
                <CardTitle>Débitos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {imovelPagamento.debitos?.debitosImovel?.some((d: any) => d.selecionado) && (
                  <div>
                    <h5 className="font-medium mb-2">Débitos do Imóvel</h5>
                    <dl className="space-y-2">
                      {imovelPagamento.debitos.debitosImovel
                        .filter((d: any) => d.selecionado)
                        .map((d: any, idx: number) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <dt className="text-muted-foreground">{d.tipo}</dt>
                            <dd>
                              R$ {parseFloat(d.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              {d.especificacao && ` - ${d.especificacao}`}
                            </dd>
                          </div>
                        ))}
                    </dl>
                  </div>
                )}
                
                {imovelPagamento.debitos?.debitosConsumo?.some((d: any) => d.selecionado) && (
                  <div>
                    <h5 className="font-medium mb-2">Débitos de Consumo</h5>
                    <dl className="space-y-2">
                      {imovelPagamento.debitos.debitosConsumo
                        .filter((d: any) => d.selecionado)
                        .map((d: any, idx: number) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <dt className="text-muted-foreground">{d.tipo}</dt>
                            <dd>
                              R$ {parseFloat(d.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              {d.especificacao && ` - ${d.especificacao}`}
                            </dd>
                          </div>
                        ))}
                    </dl>
                  </div>
                )}
                
                {imovelPagamento.debitos?.outrosDebitos && (
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Outros Débitos</dt>
                    <dd className="mt-1 text-sm whitespace-pre-wrap">{imovelPagamento.debitos.outrosDebitos}</dd>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Vendedores - Detalhado */}
          {partes.vendedores?.map((v: any, idx: number) => (
            <Card key={`vendedor-${idx}`}>
              <CardHeader>
                <CardTitle>Vendedor {idx + 1} - {v.tipo === 'fisica' ? 'Pessoa Física' : 'Pessoa Jurídica'}</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Nome{v.tipo === 'juridica' && ' / Razão Social'}</dt>
                    <dd className="mt-1 text-sm">{v.dados?.nome || v.dados?.razaoSocial || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">{v.tipo === 'fisica' ? 'CPF' : 'CNPJ'}</dt>
                    <dd className="mt-1 text-sm">{v.dados?.cpf || v.dados?.cnpj || '-'}</dd>
                  </div>
                  {v.tipo === 'fisica' && (
                    <>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">RG</dt>
                        <dd className="mt-1 text-sm">{v.dados?.rg || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Data de Nascimento</dt>
                        <dd className="mt-1 text-sm">{v.dados?.dataNascimento || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Nacionalidade</dt>
                        <dd className="mt-1 text-sm">{v.dados?.nacionalidade || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Estado Civil</dt>
                        <dd className="mt-1 text-sm">{v.dados?.estadoCivil || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Profissão</dt>
                        <dd className="mt-1 text-sm">{v.dados?.profissao || '-'}</dd>
                      </div>
                    </>
                  )}
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Email</dt>
                    <dd className="mt-1 text-sm">{v.dados?.email || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Telefone</dt>
                    <dd className="mt-1 text-sm">{v.dados?.telefone || '-'}</dd>
                  </div>
                  
                  <div className="md:col-span-2">
                    <Separator className="my-3" />
                    <h5 className="font-medium mb-2">Endereço</h5>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">CEP</dt>
                    <dd className="mt-1 text-sm">{v.dados?.cep || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Logradouro</dt>
                    <dd className="mt-1 text-sm">{v.dados?.logradouro || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Número</dt>
                    <dd className="mt-1 text-sm">{v.dados?.numero || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Complemento</dt>
                    <dd className="mt-1 text-sm">{v.dados?.complemento || 'Não informado'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Bairro</dt>
                    <dd className="mt-1 text-sm">{v.dados?.bairro || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Cidade/UF</dt>
                    <dd className="mt-1 text-sm">{v.dados?.cidade || '-'}/{v.dados?.uf || '-'}</dd>
                  </div>
                  
                  {v.tipo === 'fisica' && v.dados?.conjuge && (
                    <>
                      <div className="md:col-span-2">
                        <Separator className="my-3" />
                        <h5 className="font-medium mb-2">Dados do Cônjuge</h5>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Nome</dt>
                        <dd className="mt-1 text-sm">{v.dados.conjuge.nomeCompleto || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">CPF</dt>
                        <dd className="mt-1 text-sm">{v.dados.conjuge.cpf || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">RG</dt>
                        <dd className="mt-1 text-sm">{v.dados.conjuge.rg || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Email</dt>
                        <dd className="mt-1 text-sm">{v.dados.conjuge.email || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Nacionalidade</dt>
                        <dd className="mt-1 text-sm">{v.dados.conjuge.nacionalidade || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Profissão</dt>
                        <dd className="mt-1 text-sm">{v.dados.conjuge.profissao || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Data de Nascimento</dt>
                        <dd className="mt-1 text-sm">{v.dados.conjuge.dataNascimento || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Estado Civil</dt>
                        <dd className="mt-1 text-sm">{v.dados.conjuge.estadoCivil || '-'}</dd>
                      </div>
                    </>
                  )}
                  
                  {v.dados?.procurador && (
                    <>
                      <div className="md:col-span-2">
                        <Separator className="my-3" />
                        <h5 className="font-medium mb-2">Dados do Procurador</h5>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Nome</dt>
                        <dd className="mt-1 text-sm">{v.dados.procurador.nome || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">CPF</dt>
                        <dd className="mt-1 text-sm">{v.dados.procurador.cpf || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">RG</dt>
                        <dd className="mt-1 text-sm">{v.dados.procurador.rg || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Email</dt>
                        <dd className="mt-1 text-sm">{v.dados.procurador.email || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Telefone</dt>
                        <dd className="mt-1 text-sm">{v.dados.procurador.telefone || '-'}</dd>
                      </div>
                      
                      {/* Endereço do Procurador */}
                      {(v.dados.procurador.cep || v.dados.procurador.logradouro) && (
                        <>
                          <div className="md:col-span-2 mt-2">
                            <h6 className="text-sm font-medium text-muted-foreground mb-2">Endereço do Procurador</h6>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">CEP</dt>
                            <dd className="mt-1 text-sm">{v.dados.procurador.cep || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Logradouro</dt>
                            <dd className="mt-1 text-sm">{v.dados.procurador.logradouro || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Número</dt>
                            <dd className="mt-1 text-sm">{v.dados.procurador.numero || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Complemento</dt>
                            <dd className="mt-1 text-sm">{v.dados.procurador.complemento || 'Não informado'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Bairro</dt>
                            <dd className="mt-1 text-sm">{v.dados.procurador.bairro || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Cidade/UF</dt>
                            <dd className="mt-1 text-sm">{v.dados.procurador.cidade || '-'}/{v.dados.procurador.uf || '-'}</dd>
                          </div>
                        </>
                      )}
                    </>
                  )}

                  {v.tipo === 'juridica' && (
                    <>
                      {/* Endereço da Empresa */}
                      {(v.dados?.cepEmpresa || v.dados?.logradouroEmpresa) && (
                        <>
                          <div className="md:col-span-2">
                            <Separator className="my-3" />
                            <h5 className="font-medium mb-2">Endereço da Empresa</h5>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">CEP</dt>
                            <dd className="mt-1 text-sm">{v.dados?.cepEmpresa || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Logradouro</dt>
                            <dd className="mt-1 text-sm">{v.dados?.logradouroEmpresa || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Número</dt>
                            <dd className="mt-1 text-sm">{v.dados?.numeroEmpresa || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Complemento</dt>
                            <dd className="mt-1 text-sm">{v.dados?.complementoEmpresa || 'Não informado'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Bairro</dt>
                            <dd className="mt-1 text-sm">{v.dados?.bairroEmpresa || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Cidade/UF</dt>
                            <dd className="mt-1 text-sm">{v.dados?.cidadeEmpresa || '-'}/{v.dados?.ufEmpresa || '-'}</dd>
                          </div>
                        </>
                      )}
                      
                      {/* Representante Legal */}
                      {v.dados?.representante && (
                        <>
                          <div className="md:col-span-2">
                            <Separator className="my-3" />
                            <h5 className="font-medium mb-2">Representante Legal</h5>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Nome</dt>
                            <dd className="mt-1 text-sm">{v.dados.representante.nome || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">CPF</dt>
                            <dd className="mt-1 text-sm">{v.dados.representante.cpf || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">RG</dt>
                            <dd className="mt-1 text-sm">{v.dados.representante.rg || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Cargo</dt>
                            <dd className="mt-1 text-sm">{v.dados.representante.cargo || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Email</dt>
                            <dd className="mt-1 text-sm">{v.dados.representante.email || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Telefone</dt>
                            <dd className="mt-1 text-sm">{v.dados.representante.telefone || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Data de Nascimento</dt>
                            <dd className="mt-1 text-sm">{v.dados.representante.dataNascimento || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Nacionalidade</dt>
                            <dd className="mt-1 text-sm">{v.dados.representante.nacionalidade || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Estado Civil</dt>
                            <dd className="mt-1 text-sm">{v.dados.representante.estadoCivil || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Profissão</dt>
                            <dd className="mt-1 text-sm">{v.dados.representante.profissao || '-'}</dd>
                          </div>
                          
                          {/* Endereço do Representante */}
                          {(v.dados.representante.cep || v.dados.representante.logradouro) && (
                            <>
                              <div className="md:col-span-2 mt-2">
                                <h6 className="text-sm font-medium text-muted-foreground mb-2">Endereço do Representante</h6>
                              </div>
                              <div>
                                <dt className="text-sm font-medium text-muted-foreground">CEP</dt>
                                <dd className="mt-1 text-sm">{v.dados.representante.cep || '-'}</dd>
                              </div>
                              <div>
                                <dt className="text-sm font-medium text-muted-foreground">Logradouro</dt>
                                <dd className="mt-1 text-sm">{v.dados.representante.logradouro || '-'}</dd>
                              </div>
                              <div>
                                <dt className="text-sm font-medium text-muted-foreground">Número</dt>
                                <dd className="mt-1 text-sm">{v.dados.representante.numero || '-'}</dd>
                              </div>
                              <div>
                                <dt className="text-sm font-medium text-muted-foreground">Complemento</dt>
                                <dd className="mt-1 text-sm">{v.dados.representante.complemento || 'Não informado'}</dd>
                              </div>
                              <div>
                                <dt className="text-sm font-medium text-muted-foreground">Bairro</dt>
                                <dd className="mt-1 text-sm">{v.dados.representante.bairro || '-'}</dd>
                              </div>
                              <div>
                                <dt className="text-sm font-medium text-muted-foreground">Cidade/UF</dt>
                                <dd className="mt-1 text-sm">{v.dados.representante.cidade || '-'}/{v.dados.representante.uf || '-'}</dd>
                              </div>
                            </>
                          )}
                        </>
                      )}
                    </>
                  )}
                </dl>
              </CardContent>
            </Card>
          ))}

          {/* Compradores - Detalhado */}
          {partes.compradores?.map((c: any, idx: number) => (
            <Card key={`comprador-${idx}`}>
              <CardHeader>
                <CardTitle>Comprador {idx + 1} - {c.tipo === 'fisica' ? 'Pessoa Física' : 'Pessoa Jurídica'}</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Nome{c.tipo === 'juridica' && ' / Razão Social'}</dt>
                    <dd className="mt-1 text-sm">{c.dados?.nome || c.dados?.razaoSocial || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">{c.tipo === 'fisica' ? 'CPF' : 'CNPJ'}</dt>
                    <dd className="mt-1 text-sm">{c.dados?.cpf || c.dados?.cnpj || '-'}</dd>
                  </div>
                  {c.tipo === 'fisica' && (
                    <>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">RG</dt>
                        <dd className="mt-1 text-sm">{c.dados?.rg || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Data de Nascimento</dt>
                        <dd className="mt-1 text-sm">{c.dados?.dataNascimento || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Nacionalidade</dt>
                        <dd className="mt-1 text-sm">{c.dados?.nacionalidade || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Estado Civil</dt>
                        <dd className="mt-1 text-sm">{c.dados?.estadoCivil || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Profissão</dt>
                        <dd className="mt-1 text-sm">{c.dados?.profissao || '-'}</dd>
                      </div>
                    </>
                  )}
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Email</dt>
                    <dd className="mt-1 text-sm">{c.dados?.email || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Telefone</dt>
                    <dd className="mt-1 text-sm">{c.dados?.telefone || '-'}</dd>
                  </div>
                  
                  <div className="md:col-span-2">
                    <Separator className="my-3" />
                    <h5 className="font-medium mb-2">Endereço</h5>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">CEP</dt>
                    <dd className="mt-1 text-sm">{c.dados?.cep || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Logradouro</dt>
                    <dd className="mt-1 text-sm">{c.dados?.logradouro || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Número</dt>
                    <dd className="mt-1 text-sm">{c.dados?.numero || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Complemento</dt>
                    <dd className="mt-1 text-sm">{c.dados?.complemento || 'Não informado'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Bairro</dt>
                    <dd className="mt-1 text-sm">{c.dados?.bairro || '-'}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Cidade/UF</dt>
                    <dd className="mt-1 text-sm">{c.dados?.cidade || '-'}/{c.dados?.uf || '-'}</dd>
                  </div>
                  
                  {c.tipo === 'fisica' && c.dados?.conjuge && (
                    <>
                      <div className="md:col-span-2">
                        <Separator className="my-3" />
                        <h5 className="font-medium mb-2">Dados do Cônjuge</h5>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Nome</dt>
                        <dd className="mt-1 text-sm">{c.dados.conjuge.nomeCompleto || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">CPF</dt>
                        <dd className="mt-1 text-sm">{c.dados.conjuge.cpf || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">RG</dt>
                        <dd className="mt-1 text-sm">{c.dados.conjuge.rg || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Email</dt>
                        <dd className="mt-1 text-sm">{c.dados.conjuge.email || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Nacionalidade</dt>
                        <dd className="mt-1 text-sm">{c.dados.conjuge.nacionalidade || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Profissão</dt>
                        <dd className="mt-1 text-sm">{c.dados.conjuge.profissao || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Data de Nascimento</dt>
                        <dd className="mt-1 text-sm">{c.dados.conjuge.dataNascimento || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Estado Civil</dt>
                        <dd className="mt-1 text-sm">{c.dados.conjuge.estadoCivil || '-'}</dd>
                      </div>
                    </>
                  )}
                  
                  {c.dados?.procurador && (
                    <>
                      <div className="md:col-span-2">
                        <Separator className="my-3" />
                        <h5 className="font-medium mb-2">Dados do Procurador</h5>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Nome</dt>
                        <dd className="mt-1 text-sm">{c.dados.procurador.nome || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">CPF</dt>
                        <dd className="mt-1 text-sm">{c.dados.procurador.cpf || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">RG</dt>
                        <dd className="mt-1 text-sm">{c.dados.procurador.rg || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Email</dt>
                        <dd className="mt-1 text-sm">{c.dados.procurador.email || '-'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-muted-foreground">Telefone</dt>
                        <dd className="mt-1 text-sm">{c.dados.procurador.telefone || '-'}</dd>
                      </div>
                      
                      {/* Endereço do Procurador */}
                      {(c.dados.procurador.cep || c.dados.procurador.logradouro) && (
                        <>
                          <div className="md:col-span-2 mt-2">
                            <h6 className="text-sm font-medium text-muted-foreground mb-2">Endereço do Procurador</h6>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">CEP</dt>
                            <dd className="mt-1 text-sm">{c.dados.procurador.cep || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Logradouro</dt>
                            <dd className="mt-1 text-sm">{c.dados.procurador.logradouro || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Número</dt>
                            <dd className="mt-1 text-sm">{c.dados.procurador.numero || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Complemento</dt>
                            <dd className="mt-1 text-sm">{c.dados.procurador.complemento || 'Não informado'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Bairro</dt>
                            <dd className="mt-1 text-sm">{c.dados.procurador.bairro || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Cidade/UF</dt>
                            <dd className="mt-1 text-sm">{c.dados.procurador.cidade || '-'}/{c.dados.procurador.uf || '-'}</dd>
                          </div>
                        </>
                      )}
                    </>
                  )}

                  {c.tipo === 'juridica' && (
                    <>
                      {/* Endereço da Empresa */}
                      {(c.dados?.cepEmpresa || c.dados?.logradouroEmpresa) && (
                        <>
                          <div className="md:col-span-2">
                            <Separator className="my-3" />
                            <h5 className="font-medium mb-2">Endereço da Empresa</h5>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">CEP</dt>
                            <dd className="mt-1 text-sm">{c.dados?.cepEmpresa || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Logradouro</dt>
                            <dd className="mt-1 text-sm">{c.dados?.logradouroEmpresa || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Número</dt>
                            <dd className="mt-1 text-sm">{c.dados?.numeroEmpresa || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Complemento</dt>
                            <dd className="mt-1 text-sm">{c.dados?.complementoEmpresa || 'Não informado'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Bairro</dt>
                            <dd className="mt-1 text-sm">{c.dados?.bairroEmpresa || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Cidade/UF</dt>
                            <dd className="mt-1 text-sm">{c.dados?.cidadeEmpresa || '-'}/{c.dados?.ufEmpresa || '-'}</dd>
                          </div>
                        </>
                      )}
                      
                      {/* Representante Legal */}
                      {c.dados?.representante && (
                        <>
                          <div className="md:col-span-2">
                            <Separator className="my-3" />
                            <h5 className="font-medium mb-2">Representante Legal</h5>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Nome</dt>
                            <dd className="mt-1 text-sm">{c.dados.representante.nome || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">CPF</dt>
                            <dd className="mt-1 text-sm">{c.dados.representante.cpf || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">RG</dt>
                            <dd className="mt-1 text-sm">{c.dados.representante.rg || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Cargo</dt>
                            <dd className="mt-1 text-sm">{c.dados.representante.cargo || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Email</dt>
                            <dd className="mt-1 text-sm">{c.dados.representante.email || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Telefone</dt>
                            <dd className="mt-1 text-sm">{c.dados.representante.telefone || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Data de Nascimento</dt>
                            <dd className="mt-1 text-sm">{c.dados.representante.dataNascimento || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Nacionalidade</dt>
                            <dd className="mt-1 text-sm">{c.dados.representante.nacionalidade || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Estado Civil</dt>
                            <dd className="mt-1 text-sm">{c.dados.representante.estadoCivil || '-'}</dd>
                          </div>
                          <div>
                            <dt className="text-sm font-medium text-muted-foreground">Profissão</dt>
                            <dd className="mt-1 text-sm">{c.dados.representante.profissao || '-'}</dd>
                          </div>
                          
                          {/* Endereço do Representante */}
                          {(c.dados.representante.cep || c.dados.representante.logradouro) && (
                            <>
                              <div className="md:col-span-2 mt-2">
                                <h6 className="text-sm font-medium text-muted-foreground mb-2">Endereço do Representante</h6>
                              </div>
                              <div>
                                <dt className="text-sm font-medium text-muted-foreground">CEP</dt>
                                <dd className="mt-1 text-sm">{c.dados.representante.cep || '-'}</dd>
                              </div>
                              <div>
                                <dt className="text-sm font-medium text-muted-foreground">Logradouro</dt>
                                <dd className="mt-1 text-sm">{c.dados.representante.logradouro || '-'}</dd>
                              </div>
                              <div>
                                <dt className="text-sm font-medium text-muted-foreground">Número</dt>
                                <dd className="mt-1 text-sm">{c.dados.representante.numero || '-'}</dd>
                              </div>
                              <div>
                                <dt className="text-sm font-medium text-muted-foreground">Complemento</dt>
                                <dd className="mt-1 text-sm">{c.dados.representante.complemento || 'Não informado'}</dd>
                              </div>
                              <div>
                                <dt className="text-sm font-medium text-muted-foreground">Bairro</dt>
                                <dd className="mt-1 text-sm">{c.dados.representante.bairro || '-'}</dd>
                              </div>
                              <div>
                                <dt className="text-sm font-medium text-muted-foreground">Cidade/UF</dt>
                                <dd className="mt-1 text-sm">{c.dados.representante.cidade || '-'}/{c.dados.representante.uf || '-'}</dd>
                              </div>
                            </>
                          )}
                        </>
                      )}
                    </>
                  )}
                </dl>
              </CardContent>
            </Card>
          ))}

          {/* Pagamento - Detalhado */}
          <Card>
            <CardHeader>
              <CardTitle>Composição Detalhada do Pagamento</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-3 border-b">
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Valor Total</dt>
                    <dd className="mt-1 text-lg font-semibold">
                      {imovelPagamento.pagamento?.valorTotal 
                        ? `R$ ${parseFloat(imovelPagamento.pagamento.valorTotal).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` 
                        : '-'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Forma de Pagamento</dt>
                    <dd className="mt-1 text-sm font-medium">{imovelPagamento.pagamento?.formaPagamento || '-'}</dd>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <h5 className="font-medium">Composição do Pagamento</h5>
                  {imovelPagamento.pagamento?.sinalArras && (
                    <div className="flex justify-between text-sm">
                      <dt className="text-muted-foreground">Sinal/Arras</dt>
                      <dd>R$ {parseFloat(imovelPagamento.pagamento.sinalArras).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</dd>
                    </div>
                  )}
                  {imovelPagamento.pagamento?.recursosPropriosEscritura && (
                    <div className="flex justify-between text-sm">
                      <dt className="text-muted-foreground">Recursos Próprios (na escritura)</dt>
                      <dd>R$ {parseFloat(imovelPagamento.pagamento.recursosPropriosEscritura).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</dd>
                    </div>
                  )}
                  {imovelPagamento.pagamento?.fgts && (
                    <div className="flex justify-between text-sm">
                      <dt className="text-muted-foreground">FGTS</dt>
                      <dd>R$ {parseFloat(imovelPagamento.pagamento.fgts).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</dd>
                    </div>
                  )}
                  {imovelPagamento.pagamento?.alienacaoFiduciaria && (
                    <div className="flex justify-between text-sm">
                      <dt className="text-muted-foreground">Valor Financiado (Alienação Fiduciária)</dt>
                      <dd>R$ {parseFloat(imovelPagamento.pagamento.alienacaoFiduciaria).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</dd>
                    </div>
                  )}
                  {imovelPagamento.pagamento?.cessaoCotaConsorcio && (
                    <>
                      <div className="flex justify-between text-sm">
                        <dt className="text-muted-foreground">Cessão de Cota de Consórcio</dt>
                        <dd>R$ {parseFloat(imovelPagamento.pagamento.cessaoCotaConsorcio).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</dd>
                      </div>
                      {imovelPagamento.pagamento?.cessaoConsorcioDescricao && (
                        <div className="ml-4 text-sm text-muted-foreground">
                          {imovelPagamento.pagamento.cessaoConsorcioDescricao}
                        </div>
                      )}
                    </>
                  )}
                  {imovelPagamento.pagamento?.outrasFormas && (
                    <>
                      <div className="flex justify-between text-sm">
                        <dt className="text-muted-foreground">Outras Formas</dt>
                        <dd>R$ {parseFloat(imovelPagamento.pagamento.outrasFormas).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</dd>
                      </div>
                      {imovelPagamento.pagamento?.outrasFormasDescricao && (
                        <div className="ml-4 text-sm text-muted-foreground">
                          {imovelPagamento.pagamento.outrasFormasDescricao}
                        </div>
                      )}
                    </>
                  )}
                </div>
                
                {imovelPagamento.pagamento?.parcelas?.length > 0 && (
                  <div className="pt-3 border-t">
                    <h5 className="font-medium mb-3">Parcelas ({imovelPagamento.pagamento.parcelas.length})</h5>
                    <div className="space-y-2">
                      {imovelPagamento.pagamento.parcelas.map((p: any, i: number) => (
                        <div key={i} className="flex justify-between text-sm p-2 bg-muted/30 rounded">
                          <span className="text-muted-foreground">
                            Parcela {i + 1} - {p.tipo}
                            {p.dias && ` (${p.dias} dias)`}
                          </span>
                          <span className="font-medium">
                            R$ {parseFloat(p.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>

          {/* Comissão */}
          {imovelPagamento.comissao && (imovelPagamento.comissao.comissaoPercentual || imovelPagamento.comissao.valorTotalComissao) && (
            <Card>
              <CardHeader>
                <CardTitle>Dados da Comissão</CardTitle>
              </CardHeader>
              <CardContent>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {imovelPagamento.comissao.comissaoPercentual && (
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Percentual</dt>
                      <dd className="mt-1 text-sm">{imovelPagamento.comissao.comissaoPercentual}%</dd>
                    </div>
                  )}
                  {imovelPagamento.comissao.valorTotalComissao && (
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Valor Total</dt>
                      <dd className="mt-1 text-sm font-semibold">
                        R$ {parseFloat(imovelPagamento.comissao.valorTotalComissao).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </dd>
                    </div>
                  )}
                  {imovelPagamento.comissao.quemPagaComissao && (
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Quem Paga</dt>
                      <dd className="mt-1 text-sm">{imovelPagamento.comissao.quemPagaComissao}</dd>
                    </div>
                  )}
                  {imovelPagamento.comissao.outroQuemPaga && (
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Especificação (Quem Paga)</dt>
                      <dd className="mt-1 text-sm">{imovelPagamento.comissao.outroQuemPaga}</dd>
                    </div>
                  )}
                   {imovelPagamento.comissao.quandoPagaComissao && (
                     <div>
                       <dt className="text-sm font-medium text-muted-foreground">Quando Paga</dt>
                       <dd className="mt-1 text-sm">{imovelPagamento.comissao.quandoPagaComissao}</dd>
                     </div>
                   )}
                   {imovelPagamento.comissao.outroQuandoPaga && (
                     <div>
                       <dt className="text-sm font-medium text-muted-foreground">Especificação (Quando Paga)</dt>
                       <dd className="mt-1 text-sm">{imovelPagamento.comissao.outroQuandoPaga}</dd>
                     </div>
                   )}
                 </dl>
              </CardContent>
            </Card>
          )}

          {/* Detalhes do Negócio - Completo */}
          <Card>
            <CardHeader>
              <CardTitle>Detalhes do Negócio</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {detalhesNegocio.inclusoNoPreco && (
                  <div className="md:col-span-2">
                    <dt className="text-sm font-medium text-muted-foreground">Incluso no Preço</dt>
                    <dd className="mt-1 text-sm">{detalhesNegocio.inclusoNoPreco}</dd>
                  </div>
                )}
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Ocupação Atual</dt>
                <dd className="mt-1 text-sm">{detalhesNegocio.ocupacaoAtual || '-'}</dd>
              </div>
              {detalhesNegocio.contratoLocacao && (
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Contrato de Locação</dt>
                  <dd className="mt-1 text-sm">{detalhesNegocio.contratoLocacao}</dd>
                </div>
              )}
                {detalhesNegocio.contratoLocacao && (
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Contrato de Locação</dt>
                    <dd className="mt-1 text-sm">{detalhesNegocio.contratoLocacao}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Entrega da Posse</dt>
                  <dd className="mt-1 text-sm">{detalhesNegocio.entregaPosse || '-'}</dd>
                </div>
                {detalhesNegocio.entregaPosse === 'outro' && detalhesNegocio.outroMomentoEntrega && (
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Momento de Entrega Especificado</dt>
                    <dd className="mt-1 text-sm">{detalhesNegocio.outroMomentoEntrega}</dd>
                  </div>
                )}
                {detalhesNegocio.dataPreferencia && (
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Data de Preferência para Entrega</dt>
                    <dd className="mt-1 text-sm">{new Date(detalhesNegocio.dataPreferencia).toLocaleDateString('pt-BR')}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Situação Condomínio</dt>
                  <dd className="mt-1 text-sm">{detalhesNegocio.situacaoCondominio || '-'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-muted-foreground">Quantidade de Vagas</dt>
                  <dd className="mt-1 text-sm">{detalhesNegocio.quantidadeVagas || 0}</dd>
                </div>
                {detalhesNegocio.tipoVaga && (
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Tipo de Vaga</dt>
                    <dd className="mt-1 text-sm">{detalhesNegocio.tipoVaga}</dd>
                  </div>
                )}
                
                {/* Vaga com Registro Separado */}
                {detalhesNegocio.vagaRegistroSeparado && (detalhesNegocio.vagaRegistroSeparado.matricula || detalhesNegocio.vagaRegistroSeparado.cartorio) && (
                  <>
                    <div className="md:col-span-2">
                      <Separator className="my-3" />
                      <h5 className="font-medium mb-2">Vaga com Registro Separado</h5>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Matrícula da Vaga</dt>
                      <dd className="mt-1 text-sm">{detalhesNegocio.vagaRegistroSeparado.matricula || '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-muted-foreground">Cartório da Vaga</dt>
                      <dd className="mt-1 text-sm">{detalhesNegocio.vagaRegistroSeparado.cartorio || '-'}</dd>
                    </div>
                  </>
                )}
              </dl>
            </CardContent>
          </Card>

          {/* Observações Gerais */}
          {(detalhesNegocio.observacoesGerais || detalhesNegocio.observacoes) && (
            <Card>
              <CardHeader>
                <CardTitle>Observações Gerais</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">
                  {detalhesNegocio.observacoesGerais || detalhesNegocio.observacoes}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Documentos Anexados - Divididos por Categoria */}
          {documentos.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Documentos Anexados ({documentos.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {loadingDocs ? (
                  <div className="text-center py-4 text-muted-foreground">Carregando documentos...</div>
                ) : (
                  <div className="space-y-6">
                    {/* Documentos dos Imóveis */}
                    {documentos.filter(d => d.categoria === 'imovel').length > 0 && (
                      <div>
                        <h4 className="font-medium mb-3 flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Documentos dos Imóveis ({documentos.filter(d => d.categoria === 'imovel').length})
                        </h4>
                        <div className="space-y-2">
                          {documentos
                            .filter(d => d.categoria === 'imovel')
                            .map((doc, idx) => (
                              <div key={idx} className="flex items-center justify-between p-3 bg-muted/30 rounded">
                                <div className="flex items-center gap-2">
                                  <File className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-sm">{doc.name}</span>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => baixarDocumento(doc.url, doc.name)}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Documentos dos Vendedores */}
                    {documentos.filter(d => d.categoria === 'vendedor').length > 0 && (
                      <div>
                        <h4 className="font-medium mb-3 flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Documentos dos Vendedores ({documentos.filter(d => d.categoria === 'vendedor').length})
                        </h4>
                        <div className="space-y-2">
                          {documentos
                            .filter(d => d.categoria === 'vendedor')
                            .map((doc, idx) => (
                              <div key={idx} className="flex items-center justify-between p-3 bg-muted/30 rounded">
                                <div className="flex items-center gap-2">
                                  <File className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-sm">{doc.name}</span>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => baixarDocumento(doc.url, doc.name)}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Documentos dos Compradores */}
                    {documentos.filter(d => d.categoria === 'comprador').length > 0 && (
                      <div>
                        <h4 className="font-medium mb-3 flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          Documentos dos Compradores ({documentos.filter(d => d.categoria === 'comprador').length})
                        </h4>
                        <div className="space-y-2">
                          {documentos
                            .filter(d => d.categoria === 'comprador')
                            .map((doc, idx) => (
                              <div key={idx} className="flex items-center justify-between p-3 bg-muted/30 rounded">
                                <div className="flex items-center gap-2">
                                  <File className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-sm">{doc.name}</span>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => baixarDocumento(doc.url, doc.name)}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    <Separator />
                    <Button onClick={baixarTodosDocumentos} variant="outline" className="w-full">
                      <Download className="h-4 w-4 mr-2" />
                      Baixar Todos os Documentos (ZIP)
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4 justify-between">
          <Button onClick={voltar} variant="outline" size="lg" className="w-full sm:w-auto gap-2">
            <ChevronLeft className="h-4 w-4" />
            Voltar
          </Button>
          
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
            <Button onClick={exportarPDF} variant="outline" size="lg" className="w-full sm:w-auto gap-2">
              <Download className="h-4 w-4" />
              Exportar PDF
            </Button>
            <Button onClick={exportarDOCX} variant="outline" size="lg" className="w-full sm:w-auto gap-2">
              <Download className="h-4 w-4" />
              Exportar DOCX
            </Button>
            <Button 
              onClick={gerarContratoFinal} 
              size="lg" 
              className="w-full sm:w-auto gap-2"
              disabled={formularioFinalizado}
            >
              <FileText className="h-4 w-4" />
              {formularioFinalizado ? "Venda Enviada ✓" : "Enviar Venda"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Resumo;
