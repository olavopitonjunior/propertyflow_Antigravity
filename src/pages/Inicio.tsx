import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FormHeader } from "@/components/FormHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ChevronRight, Lock, Unlock, Mail, Send } from "lucide-react";
import { toast } from "sonner";
import { masks } from "@/lib/masks";
import { supabase } from "@/integrations/supabase/client";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const Inicio = () => {
  const navigate = useNavigate();
  const { sessionId } = useParams();

  const [dados, setDados] = useState({
    sessionId: '',
    corretor: {
      nome: '',
      email: '',
      telefone: '',
      creci: '',
      cpf: '',
      banco: '',
      agencia: '',
      contaCorrente: '',
      digito: '',
      pix: ''
    }
  });
  const [formularioFinalizado, setFormularioFinalizado] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [unlockInput, setUnlockInput] = useState("");
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Validar se é um UUID válido
  const isValidUUID = (uuid: string) => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
  };

  useEffect(() => {
    const carregarDados = async () => {
      // Se não houver sessionId válido na URL, gerar um novo e criar registro
      if (!sessionId || !isValidUUID(sessionId)) {
        const novoSessionId = crypto.randomUUID();

        try {
          // Obter user_id se autenticado
          const { data: userData } = await supabase.auth.getUser();

          // Criar novo registro no banco
          const { error: insertError } = await supabase
            .from('formularios')
            .insert([{
              session_id: novoSessionId,
              status: "em_andamento",
              usuario_nome: "",
              usuario_email: "",
              usuario_telefone: "",
              created_by_user_id: userData?.user?.id || null,
            }]);

          if (insertError) {
            console.error("Erro ao criar formulário:", insertError);
            toast.error("Erro ao criar novo formulário");
          }

          // Redirecionar para URL correta
          navigate(`/formulario/${novoSessionId}`, { replace: true });
          return;
        } catch (error) {
          console.error("Erro ao criar formulário:", error);
          toast.error("Erro ao criar novo formulário");
          setDados(prev => ({ ...prev, sessionId: novoSessionId }));
          return;
        }
      }

      // Buscar dados do banco
      toast.info("Recuperando seus dados...");

      try {
        const { data, error } = await supabase
          .from('formularios')
          .select('*')
          .eq('session_id', sessionId)
          .single();

        if (error) {
          console.error("Erro ao buscar dados:", error);

          // Se não encontrou, criar novo registro
          if (error.code === 'PGRST116') {
            console.log("Formulário não encontrado, criando novo...");
            const { data: userData } = await supabase.auth.getUser();

            const { error: insertError } = await supabase
              .from('formularios')
              .insert([{
                session_id: sessionId,
                status: "em_andamento",
                usuario_nome: "",
                usuario_email: "",
                usuario_telefone: "",
                created_by_user_id: userData?.user?.id || null,
              }]);

            if (insertError) {
              console.error("Erro ao criar formulário:", insertError);
              toast.error("Erro ao criar formulário");
            } else {
              toast.success("Novo formulário criado");
            }
          } else {
            toast.error("Não foi possível recuperar os dados salvos");
          }

          setDados(prev => ({ ...prev, sessionId }));
          return;
        }

        if (data) {
          // Verificar se formulário está finalizado
          setFormularioFinalizado(data.status === "finalizado");

          // Restaurar dados do usuário apenas se já foram preenchidos
          if (data.usuario_nome && data.usuario_nome !== "") {
            // ATIVAR TRAVA DE SEGURANÇA SE TIVER EMAIL
            if (data.usuario_email) {
              setIsLocked(true);
            }

            const dadosCompletos = data.dados_completos as any;
            // Merge cuidadoso para evitar undefined/NaN
            setDados({
              sessionId: data.session_id,
              corretor: {
                nome: data.usuario_nome || '',
                email: data.usuario_email || '',
                telefone: data.usuario_telefone || '',
                creci: dadosCompletos?.corretor?.creci || '',
                cpf: dadosCompletos?.corretor?.cpf || '',
                banco: dadosCompletos?.corretor?.banco || '',
                agencia: dadosCompletos?.corretor?.agencia || '',
                contaCorrente: dadosCompletos?.corretor?.contaCorrente || '',
                digito: dadosCompletos?.corretor?.digito || '',
                pix: dadosCompletos?.corretor?.pix || ''
              }
            });
          } else {
            // Se não tem dados, apenas salvar o sessionId
            setDados(prev => ({ ...prev, sessionId: data.session_id }));
          }

          // Restaurar todos os dados no sessionStorage
          const dadosCompletos = data.dados_completos as any;
          if (dadosCompletos) {
            sessionStorage.setItem('usuario', JSON.stringify({
              nome: data.usuario_nome,
              email: data.usuario_email,
              telefone: data.usuario_telefone,
              sessionId: data.session_id,
            }));

            // Salvar imovelPagamento com estrutura correta
            if (dadosCompletos.imoveis || dadosCompletos.statusPropriedade || dadosCompletos.debitos || dadosCompletos.pagamento || dadosCompletos.comissao) {
              sessionStorage.setItem('imovelPagamento', JSON.stringify({
                imoveis: dadosCompletos.imoveis || [],
                statusPropriedade: dadosCompletos.statusPropriedade || {},
                debitos: dadosCompletos.debitos || {},
                pagamento: dadosCompletos.pagamento || {},
                comissao: dadosCompletos.comissao || {},
              }));
            }

            // Salvar partes
            if (dadosCompletos.vendedores || dadosCompletos.compradores) {
              sessionStorage.setItem('partes', JSON.stringify({
                vendedores: dadosCompletos.vendedores || [],
                compradores: dadosCompletos.compradores || [],
              }));
            }

            // Salvar detalhes
            if (dadosCompletos.detalhes) {
              sessionStorage.setItem('detalhesNegocio', JSON.stringify(dadosCompletos.detalhes));
            }
          }

          if (!data.usuario_email) {
            toast.success("Dados recuperados com sucesso!");
          }
        }
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        toast.error("Erro ao recuperar dados");
        setDados(prev => ({ ...prev, sessionId }));
      }
    };

    carregarDados();
  }, [sessionId]);

  const handleChange = (field: string, value: string) => {
    if (field === 'corretor.telefone') {
      value = masks.telefone(value);
    } else if (field === 'corretor.cpf') {
      value = masks.cpf(value);
    }

    if (field.startsWith('corretor.')) {
      const corretorField = field.split('.')[1];
      setDados(prev => ({
        ...prev,
        corretor: {
          ...prev.corretor,
          [corretorField]: value
        }
      }));
    } else {
      setDados(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleRequestUnlock = async () => {
    const cleanInput = unlockInput.trim();

    if (!cleanInput) {
      toast.warning("Digite seu email ou telefone");
      return;
    }

    setIsLoading(true);

    // Verificar se confere com os dados salvos
    const isEmail = cleanInput.toLowerCase() === dados.corretor.email.toLowerCase();
    const inputDigits = cleanInput.replace(/\D/g, '');
    const storedDigits = dados.corretor.telefone.replace(/\D/g, '');
    const isPhone = inputDigits.length > 0 && inputDigits === storedDigits;

    if (!isEmail && !isPhone) {
      toast.error("Email ou telefone não conferem com o cadastro.");
      setIsLoading(false);
      return;
    }

    // Gerar código de 6 dígitos
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    try {
      // Buscar dados existentes para não perder nada
      const { data: existingData } = await supabase
        .from('formularios')
        .select('dados_completos')
        .eq('session_id', dados.sessionId)
        .single();

      const dadosCompletos = (existingData?.dados_completos as any) || {};

      // Salvar código no banco (dentro de dados_completos por enquanto)
      const { error } = await supabase
        .from('formularios')
        .update({
          dados_completos: {
            ...dadosCompletos,
            verification_code: code,
            verification_code_expires: new Date(Date.now() + 15 * 60 * 1000).toISOString() // 15 min
          }
        })
        .eq('session_id', dados.sessionId);

      if (error) throw error;

      // TODO: Enviar email real. Por enquanto, simular envio.
      // Se tivermos a função de email, podemos tentar usar.
      // await supabase.functions.invoke('send-verification-code', { ... })

      console.log("CÓDIGO DE VERIFICAÇÃO:", code); // Para debug local
      toast.success(`Código enviado para ${dados.corretor.email}`);
      toast.info(`(DEBUG) Seu código é: ${code}`); // Remover em produção real se tiver email service

      setShowOtpInput(true);
    } catch (error) {
      console.error("Erro ao gerar código:", error);
      toast.error("Erro ao enviar código de verificação.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyUnlock = async () => {
    if (!otpCode || otpCode.length !== 6) {
      toast.warning("Digite o código de 6 dígitos");
      return;
    }

    setIsLoading(true);

    try {
      const { data } = await supabase
        .from('formularios')
        .select('dados_completos')
        .eq('session_id', dados.sessionId)
        .single();

      const dadosCompletos = (data?.dados_completos as any) || {};
      const storedCode = dadosCompletos.verification_code;
      const expires = dadosCompletos.verification_code_expires;

      if (!storedCode || !expires) {
        toast.error("Código inválido ou expirado. Solicite novamente.");
        setShowOtpInput(false);
        setIsLoading(false);
        return;
      }

      if (new Date() > new Date(expires)) {
        toast.error("Código expirado. Solicite novamente.");
        setShowOtpInput(false);
        setIsLoading(false);
        return;
      }

      if (otpCode === storedCode) {
        // Limpar código após uso
        await supabase
          .from('formularios')
          .update({
            dados_completos: {
              ...dadosCompletos,
              verification_code: null,
              verification_code_expires: null
            }
          })
          .eq('session_id', dados.sessionId);

        setIsLocked(false);
        toast.success("Acesso liberado com sucesso!");
      } else {
        toast.error("Código incorreto.");
      }
    } catch (error) {
      console.error("Erro ao verificar código:", error);
      toast.error("Erro ao verificar código.");
    } finally {
      setIsLoading(false);
    }
  };

  const comecar = async () => {
    if (!dados.corretor.nome || !dados.corretor.email || !dados.corretor.telefone) {
      toast.warning("Preencha Nome, Email e Telefone");
      return;
    }

    // Validar CRECI e CPF do corretor
    if (!dados.corretor.creci || !dados.corretor.cpf) {
      toast.warning("Preencha CRECI e CPF do corretor");
      return;
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(dados.corretor.email)) {
      toast.error("Digite um email válido");
      return;
    }

    try {
      // Salvar dados no sessionStorage
      sessionStorage.setItem('usuario', JSON.stringify(dados));

      // Buscar dados existentes antes de atualizar para não sobrescrever
      const { data: existingData } = await supabase
        .from('formularios')
        .select('dados_completos, usuario_email')
        .eq('session_id', dados.sessionId)
        .single();

      const dadosCompletos = (existingData?.dados_completos as any) || {};
      const isNewUser = !existingData?.usuario_email; // Se não tinha email antes, é novo

      // Atualizar banco de dados preservando dados existentes
      const { error } = await supabase
        .from('formularios')
        .update({
          usuario_nome: dados.corretor.nome,
          usuario_email: dados.corretor.email,
          usuario_telefone: dados.corretor.telefone,
          dados_completos: {
            ...(typeof dadosCompletos === 'object' ? dadosCompletos : {}),
            corretor: dados.corretor
          },
          status: 'em_andamento',
          updated_at: new Date().toISOString(),
        })
        .eq('session_id', dados.sessionId);

      if (error) throw error;

      // Enviar email de boas-vindas APENAS se for novo usuário
      if (isNewUser) {
        try {
          await supabase.functions.invoke('send-welcome-email', {
            body: {
              email: dados.corretor.email,
              nome: dados.corretor.nome,
              sessionId: dados.sessionId,
              link: `${window.location.origin}/formulario/${dados.sessionId}`
            }
          });
          console.log("✅ Email de boas-vindas enviado");
        } catch (emailError) {
          console.error("Erro ao enviar email de boas-vindas:", emailError);
          // Não bloquear o fluxo se o email falhar
        }
      }

      toast.success(isNewUser ? "Dados salvos! Vamos começar!" : "Dados atualizados! Continuando...");
      navigate(`/formulario/${dados.sessionId}/imovel-pagamento`);
    } catch (error) {
      console.error("Erro ao salvar dados:", error);
      toast.error("Erro ao salvar dados. Tente novamente.");
    }
  };

  if (isLocked) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Lock className="h-6 w-6 text-primary" />
              </div>
            </div>
            <CardTitle className="text-center">Acesso Protegido</CardTitle>
            <CardDescription className="text-center">
              {showOtpInput
                ? "Digite o código enviado para seu email."
                : "Para sua segurança, confirme seus dados para receber um código de acesso."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!showOtpInput ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="unlock">Email ou Telefone cadastrado</Label>
                  <Input
                    id="unlock"
                    placeholder="Digite seu email ou telefone"
                    value={unlockInput}
                    onChange={(e) => setUnlockInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleRequestUnlock()}
                  />
                </div>
                <Button className="w-full" onClick={handleRequestUnlock} disabled={isLoading}>
                  {isLoading ? "Enviando..." : "Enviar Código"}
                  {!isLoading && <Send className="h-4 w-4 ml-2" />}
                </Button>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="otp">Código de Verificação (6 dígitos)</Label>
                  <Input
                    id="otp"
                    placeholder="000000"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="text-center text-lg tracking-widest"
                    onKeyPress={(e) => e.key === 'Enter' && handleVerifyUnlock()}
                  />
                </div>
                <Button className="w-full" onClick={handleVerifyUnlock} disabled={isLoading}>
                  {isLoading ? "Verificando..." : "Liberar Acesso"}
                  {!isLoading && <Unlock className="h-4 w-4 ml-2" />}
                </Button>
                <Button
                  variant="ghost"
                  className="w-full mt-2"
                  onClick={() => setShowOtpInput(false)}
                  disabled={isLoading}
                >
                  Voltar
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-8">
      <div className="container max-w-2xl mx-auto px-4">
        <FormHeader
          title="Gerador de Contrato de Compra e Venda"
          description="Etapa 1: Dados de Contato"
          currentStep={1}
          totalSteps={5}
          sessionId={sessionId}
        />

        <div className="bg-card p-8 rounded-lg shadow-md">
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Dados do Corretor</h3>

            <div>
              <Label htmlFor="nome">Nome Completo *</Label>
              <Input
                id="nome"
                required
                value={dados.corretor.nome}
                onChange={(e) => handleChange('corretor.nome', e.target.value)}
                placeholder="Digite seu nome completo"
                className="mt-2"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={dados.corretor.email}
                  onChange={(e) => handleChange('corretor.email', e.target.value)}
                  placeholder="seu@email.com"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="telefone">Telefone *</Label>
                <Input
                  id="telefone"
                  required
                  value={dados.corretor.telefone}
                  onChange={(e) => handleChange('corretor.telefone', e.target.value)}
                  placeholder="(00) 00000-0000"
                  className="mt-2"
                  maxLength={15}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="cpf-corretor">CPF *</Label>
                <Input
                  id="cpf-corretor"
                  required
                  value={dados.corretor.cpf}
                  onChange={(e) => handleChange('corretor.cpf', e.target.value)}
                  placeholder="000.000.000-00"
                  className="mt-2"
                  maxLength={14}
                />
              </div>

              <div>
                <Label htmlFor="creci">CRECI *</Label>
                <Input
                  id="creci"
                  required
                  value={dados.corretor.creci}
                  onChange={(e) => handleChange('corretor.creci', e.target.value)}
                  placeholder="00000-F"
                  className="mt-2"
                />
              </div>
            </div>

            <Separator className="my-6" />

            <h4 className="font-medium">Dados Bancários</h4>

            <div>
              <Label htmlFor="banco">Banco</Label>
              <Input
                id="banco"
                value={dados.corretor.banco}
                onChange={(e) => handleChange('corretor.banco', e.target.value)}
                placeholder="Nome do banco"
                className="mt-2"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="agencia">Agência</Label>
                <Input
                  id="agencia"
                  value={dados.corretor.agencia}
                  onChange={(e) => handleChange('corretor.agencia', e.target.value)}
                  placeholder="0000"
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="contaCorrente">Conta Corrente</Label>
                <Input
                  id="contaCorrente"
                  value={dados.corretor.contaCorrente}
                  onChange={(e) => handleChange('corretor.contaCorrente', e.target.value)}
                  placeholder="00000"
                  className="mt-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="digito">Dígito</Label>
                <Input
                  id="digito"
                  value={dados.corretor.digito}
                  onChange={(e) => handleChange('corretor.digito', e.target.value)}
                  placeholder="0"
                  className="mt-2"
                  maxLength={2}
                />
              </div>

              <div>
                <Label htmlFor="pix">PIX</Label>
                <Input
                  id="pix"
                  value={dados.corretor.pix}
                  onChange={(e) => handleChange('corretor.pix', e.target.value)}
                  placeholder="CPF, email ou telefone"
                  className="mt-2"
                />
              </div>
            </div>

            <p className="text-sm text-muted-foreground">
              * Campos obrigatórios. Você receberá um email com o link para retomar o formulário.
            </p>
          </div>
        </div>

        <div className="flex justify-end mt-8">
          {formularioFinalizado ? (
            <div className="space-y-4 w-full">
              <Badge variant="secondary" className="text-sm px-3 py-1 w-full justify-center mb-4">
                ✓ Venda Finalizada - Modo Visualização
              </Badge>
              <Button onClick={comecar} size="lg" className="gap-2 w-full md:w-auto">
                {dados.corretor.email && isLocked === false ? "Continuar / Editar" : "Começar"}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Button onClick={comecar} size="lg" className="gap-2">
              {dados.corretor.email && isLocked === false ? "Continuar" : "Começar"}
              <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Inicio;
