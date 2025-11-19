import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { LogOut, Settings, Plus, Copy, ExternalLink, Search, FileText, Clock, Trash2, RefreshCw } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Formulario {
  id: string;
  session_id: string;
  codigo_proposta?: string;
  usuario_nome: string;
  usuario_email: string;
  status: string;
  created_at: string;
  endereco_imovel?: string;
  numero_imovel?: string;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");
  const [formularios, setFormularios] = useState<Formulario[]>([]);
  const [filteredFormularios, setFilteredFormularios] = useState<Formulario[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"todos" | "rascunho" | "em_andamento" | "finalizado">("todos");
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [showCodigoDialog, setShowCodigoDialog] = useState(false);
  const [codigoProposta, setCodigoProposta] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; form: Formulario | null }>({
    open: false,
    form: null,
  });
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    loadUserData();
    loadFormularios();
    checkAdminStatus();

    // Auto-refresh a cada 10 segundos
    const interval = setInterval(() => {
      loadFormularios();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterFormularios();
  }, [formularios, searchTerm, statusFilter]);

  const loadUserData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("admin_profiles")
        .select("nome")
        .eq("id", user.id)
        .single();

      if (profile) {
        setUserName(profile.nome);
      }
    }
  };

  const checkAdminStatus = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .single();

    setIsAdmin(!!roleData);
  };

  const loadFormularios = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("formularios")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      const formulariosFormatados = data.map((f: any) => {
        const dadosCompletos = f.dados_completos || {};
        const primeiroImovel = dadosCompletos.imoveis?.[0];

        return {
          id: f.id,
          session_id: f.session_id,
          codigo_proposta: f.codigo_proposta,
          usuario_nome: f.usuario_nome || "Não informado",
          usuario_email: f.usuario_email || "Não informado",
          status: f.status,
          created_at: f.created_at,
          endereco_imovel: primeiroImovel?.endereco || null,
          numero_imovel: primeiroImovel?.numero || null,
        };
      });

      setFormularios(formulariosFormatados);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar formulários",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const filterFormularios = () => {
    let filtered = formularios;

    // Filter by status
    if (statusFilter !== "todos") {
      filtered = filtered.filter(f => f.status === statusFilter);
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(f =>
        f.usuario_nome.toLowerCase().includes(term) ||
        f.usuario_email.toLowerCase().includes(term) ||
        f.codigo_proposta?.toLowerCase().includes(term) ||
        f.endereco_imovel?.toLowerCase().includes(term)
      );
    }

    setFilteredFormularios(filtered);
  };

  const getFormulariosDoMes = () => {
    const hoje = new Date();
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    return formularios.filter(f => new Date(f.created_at) >= inicioMes).length;
  };

  const getFormulariosEmPreenchimento = () => {
    return formularios.filter(f => f.status === "em_andamento" || f.status === "rascunho").length;
  };

  const handleNovoFormulario = () => {
    setCodigoProposta("");
    setShowCodigoDialog(true);
  };

  const criarFormularioComCodigo = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast({
          variant: "destructive",
          title: "Erro de autenticação",
          description: "Você precisa estar logado para criar formulários.",
        });
        return;
      }

      let sessionId = crypto.randomUUID();
      let tentativas = 0;

      // Verificar se já existe (improvável mas possível com UNIQUE constraint)
      while (tentativas < 3) {
        const { data } = await supabase
          .from("formularios")
          .select("id")
          .eq("session_id", sessionId)
          .maybeSingle();

        if (!data) break; // SessionId único encontrado

        sessionId = crypto.randomUUID(); // Tentar novo ID
        tentativas++;
      }

      const { error } = await supabase
        .from("formularios")
        .insert([{
          session_id: sessionId,
          codigo_proposta: codigoProposta || null,
          status: "rascunho",
          usuario_nome: "",
          usuario_email: "",
          usuario_telefone: "",
          created_by_user_id: user.id,
        }]);

      if (error) throw error;

      const link = `${window.location.origin}/formulario/${sessionId}`;
      setGeneratedLink(link);
      setShowCodigoDialog(false);
      setShowLinkDialog(true);

      // Reload formulários
      loadFormularios();

      toast({
        title: "Formulário criado!",
        description: "Copie o link e envie para o corretor.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar formulário",
        description: error.message,
      });
    }
  };

  const handleDeleteFormulario = async (id: string, sessionId: string) => {
    try {
      // 1. Deletar documentos do storage
      const { data: files } = await supabase.storage
        .from("formulario-docs")
        .list(sessionId);

      if (files && files.length > 0) {
        const filePaths = files.map(file => `${sessionId}/${file.name}`);
        await supabase.storage
          .from("formulario-docs")
          .remove(filePaths);
      }

      // 2. Deletar registro do banco
      const { error } = await supabase
        .from("formularios")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Formulário excluído",
        description: "O formulário foi removido com sucesso.",
      });

      // Recarregar lista
      loadFormularios();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir formulário",
        description: error.message,
      });
    } finally {
      setDeleteDialog({ open: false, form: null });
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    toast({
      title: "Link copiado!",
      description: "Cole e envie para o corretor.",
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadFormularios();
      toast({
        title: "Lista atualizada!",
        description: "Os formulários foram recarregados.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar lista",
        description: "Tente novamente.",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; label: string }> = {
      rascunho: { variant: "secondary", label: "Rascunho" },
      em_andamento: { variant: "default", label: "Em Preenchimento" },
      finalizado: { variant: "outline", label: "Finalizado" },
    };

    const config = variants[status] || { variant: "secondary", label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <FileText className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">Gerador de Contratos</h1>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 md:gap-4">
            <span className="text-sm text-muted-foreground w-full md:w-auto text-center">
              Bem-vindo, <strong>{userName}</strong>
            </span>
            {isAdmin && (
              <>
                <Button variant="outline" size="sm" onClick={() => navigate("/dashboard/usuarios")}>
                  <Settings className="h-4 w-4 mr-2" />
                  <span className="hidden md:inline">Usuários</span>
                </Button>
                <Button variant="outline" size="sm" onClick={() => navigate("/dashboard/documentos")}>
                  <FileText className="h-4 w-4 mr-2" />
                  <span className="hidden md:inline">Documentos</span>
                </Button>
              </>
            )}
            <Button variant="outline" size="sm" onClick={() => navigate("/dashboard/configuracoes")}>
              <Settings className="h-4 w-4 mr-2" />
              <span className="hidden md:inline">Configurações</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Actions Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
          <div className="flex gap-3 w-full md:w-auto">
            <Button onClick={handleNovoFormulario} size="lg" className="flex-1 md:flex-none">
              <Plus className="h-4 w-4 mr-2" />
              Novo Formulário
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>
          </div>

          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-2 gap-4 md:gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">No Mês</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{getFormulariosDoMes()}</div>
              <p className="text-xs text-muted-foreground">Criados este mês</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Em Aberto</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{getFormulariosEmPreenchimento()}</div>
              <p className="text-xs text-muted-foreground">Aguardando</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <Button
            variant={statusFilter === "todos" ? "default" : "outline"}
            onClick={() => setStatusFilter("todos")}
            size="sm"
          >
            Todos
          </Button>
          <Button
            variant={statusFilter === "rascunho" ? "default" : "outline"}
            onClick={() => setStatusFilter("rascunho")}
            size="sm"
          >
            Rascunhos
          </Button>
          <Button
            variant={statusFilter === "em_andamento" ? "default" : "outline"}
            onClick={() => setStatusFilter("em_andamento")}
            size="sm"
          >
            Em Andamento
          </Button>
          <Button
            variant={statusFilter === "finalizado" ? "default" : "outline"}
            onClick={() => setStatusFilter("finalizado")}
            size="sm"
          >
            Finalizados
          </Button>
        </div>

        {/* Formularios List */}
        <Card>
          <CardHeader>
            <CardTitle>Formulários</CardTitle>
            <CardDescription>Listagem de todos os formulários criados</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-muted rounded w-3/4 mx-auto"></div>
                  <div className="h-4 bg-muted rounded w-1/2 mx-auto"></div>
                </div>
              </div>
            ) : filteredFormularios.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  {searchTerm || statusFilter !== "todos"
                    ? "Nenhum formulário encontrado"
                    : "Nenhum formulário criado ainda"}
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left p-2">Código</th>
                        <th className="text-left p-2">Nome</th>
                        <th className="text-left p-2">Email</th>
                        <th className="text-left p-2">Endereço</th>
                        <th className="text-left p-2">Status</th>
                        <th className="text-left p-2">Data</th>
                        <th className="text-left p-2">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredFormularios.map((form) => (
                        <tr key={form.id} className="border-b hover:bg-muted/50">
                          <td className="p-2 font-mono text-sm">{form.codigo_proposta || "-"}</td>
                          <td className="p-2">{form.usuario_nome}</td>
                          <td className="p-2 text-sm text-muted-foreground">{form.usuario_email}</td>
                          <td className="p-2 text-sm">
                            {form.endereco_imovel
                              ? `${form.endereco_imovel}${form.numero_imovel ? ', ' + form.numero_imovel : ''}`
                              : "Não informado"}
                          </td>
                          <td className="p-2">{getStatusBadge(form.status)}</td>
                          <td className="p-2 text-sm">
                            {format(new Date(form.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                          </td>
                          <td className="p-2">
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const link = `${window.location.origin}/formulario/${form.session_id}`;
                                  navigator.clipboard.writeText(link);
                                  toast({ title: "Link copiado!" });
                                }}
                                title="Copiar link"
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => window.open(`/formulario/${form.session_id}/resumo`, '_blank')}
                                title="Ver resumo"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setDeleteDialog({ open: true, form })}
                                title="Excluir"
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden space-y-4">
                  {filteredFormularios.map((form) => (
                    <div key={form.id} className="border rounded-lg p-4 space-y-3 bg-card">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{form.usuario_nome || "Sem nome"}</p>
                          <p className="text-xs text-muted-foreground">{form.codigo_proposta}</p>
                        </div>
                        {getStatusBadge(form.status)}
                      </div>

                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>{form.usuario_email}</p>
                        <p>{form.endereco_imovel ? `${form.endereco_imovel}, ${form.numero_imovel}` : "Sem endereço"}</p>
                        <p className="text-xs pt-1">
                          {format(new Date(form.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                        </p>
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            const link = `${window.location.origin}/formulario/${form.session_id}`;
                            navigator.clipboard.writeText(link);
                            toast({ title: "Link copiado!" });
                          }}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(`/formulario/${form.session_id}/resumo`, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteDialog({ open: true, form })}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Link Dialog */}
      <Dialog open={showLinkDialog} onOpenChange={setShowLinkDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Formulário Criado!</DialogTitle>
            <DialogDescription>
              Copie o link abaixo e envie para o corretor.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input value={generatedLink} readOnly />
              <Button onClick={copyLink}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <Button variant="outline" className="w-full" onClick={() => setShowLinkDialog(false)}>
              Fechar
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Código da Proposta Dialog */}
      <Dialog open={showCodigoDialog} onOpenChange={setShowCodigoDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Novo Formulário</DialogTitle>
            <DialogDescription>
              Opcionalmente, informe o código da proposta.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="codigo">Código da Proposta (opcional)</Label>
              <Input
                id="codigo"
                placeholder="Ex: PROP-2025-001"
                value={codigoProposta}
                onChange={(e) => setCodigoProposta(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && criarFormularioComCodigo()}
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowCodigoDialog(false)}>
                Cancelar
              </Button>
              <Button className="flex-1" onClick={criarFormularioComCodigo}>
                Criar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => !open && setDeleteDialog({ open: false, form: null })}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o formulário de <strong>{deleteDialog.form?.usuario_nome}</strong>?
              <br />
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteDialog.form && handleDeleteFormulario(deleteDialog.form.id, deleteDialog.form.session_id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
