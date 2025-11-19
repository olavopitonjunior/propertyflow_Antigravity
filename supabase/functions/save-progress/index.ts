import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.38.4";
import { Resend } from "https://esm.sh/resend@4.0.0";

// Validation schemas usando regex patterns
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 255;
};

const validatePhone = (phone: string): boolean => {
  // Aceita formatos: (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
  const phoneRegex = /^\(\d{2}\)\s?\d{4,5}-?\d{4}$/;
  return phoneRegex.test(phone) && phone.length <= 20;
};

const validateName = (name: string): boolean => {
  return name.length >= 1 && name.length <= 200;
};

const validateUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SaveProgressRequest {
  sessionId: string;
  usuario?: {
    nome: string;
    email: string;
    telefone: string;
  };
  // Formato antigo (compatibilidade)
  usuarioNome?: string;
  usuarioEmail?: string;
  usuarioTelefone?: string;
  dadosCompletos: any;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const rawData = await req.json();
    const { sessionId, usuario, usuarioNome, usuarioEmail, usuarioTelefone, dadosCompletos } = rawData as SaveProgressRequest;

    // VALIDAÇÃO DE INPUTS
    if (!sessionId || !validateUUID(sessionId)) {
      return new Response(
        JSON.stringify({ error: "sessionId inválido ou ausente" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Compatibilidade com ambos os formatos
    const nome = usuario?.nome || usuarioNome || "";
    const email = usuario?.email || usuarioEmail || "";
    const telefone = usuario?.telefone || usuarioTelefone || "";

    // Validar dados do usuário
    if (!nome || !validateName(nome)) {
      return new Response(
        JSON.stringify({ error: "Nome inválido (min 1, max 200 caracteres)" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!email || !validateEmail(email)) {
      return new Response(
        JSON.stringify({ error: "Email inválido" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (telefone && !validatePhone(telefone)) {
      return new Response(
        JSON.stringify({ error: "Telefone inválido. Use formato: (XX) XXXXX-XXXX" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validar tamanho de dadosCompletos para prevenir DoS
    const dadosString = JSON.stringify(dadosCompletos);
    if (dadosString.length > 1000000) { // 1MB limite
      return new Response(
        JSON.stringify({ error: "Dados muito grandes" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Criar cliente Supabase
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Criar ou atualizar corretor
    let corretorId = null;
    if (email) {
      const corretorData = dadosCompletos?.corretor || {};
      
      const { data: existingCorretor } = await supabase
        .from("corretores")
        .select("id")
        .eq("email", email)
        .single();

      if (existingCorretor) {
        // Atualizar corretor existente
        const { error: updateCorretorError } = await supabase
          .from("corretores")
          .update({
            nome,
            telefone,
            cpf: corretorData.cpf || null,
            creci: corretorData.creci || null,
            banco: corretorData.banco || null,
            agencia: corretorData.agencia || null,
            conta: corretorData.contaCorrente ? `${corretorData.contaCorrente}-${corretorData.digito || '0'}` : null,
            tipo_conta: corretorData.tipoConta || null,
            pix: corretorData.pix || null,
            updated_at: new Date().toISOString(),
          })
          .eq("email", email);

        if (updateCorretorError) {
          console.error("Erro ao atualizar corretor:", updateCorretorError.code);
        } else {
          corretorId = existingCorretor.id;
        }
      } else {
        // Criar novo corretor
        const { data: newCorretor, error: insertCorretorError } = await supabase
          .from("corretores")
          .insert({
            nome,
            email,
            telefone,
            cpf: corretorData.cpf || null,
            creci: corretorData.creci || null,
            banco: corretorData.banco || null,
            agencia: corretorData.agencia || null,
            conta: corretorData.contaCorrente ? `${corretorData.contaCorrente}-${corretorData.digito || '0'}` : null,
            tipo_conta: corretorData.tipoConta || null,
            pix: corretorData.pix || null,
          })
          .select()
          .single();

        if (insertCorretorError) {
          console.error("Erro ao criar corretor:", insertCorretorError.code);
        } else {
          corretorId = newCorretor.id;
        }
      }
    }

    // Verificar se já existe um registro para esta sessão
    const { data: existing } = await supabase
      .from("formularios")
      .select("id, created_at, updated_at")
      .eq("session_id", sessionId)
      .single();

    // Determinar se é o primeiro salvamento
    const isPrimeiroSalvamento = !existing;
    let shouldSendEmail = isPrimeiroSalvamento;

    if (existing) {
      // Atualizar registro existente
      const { error: updateError } = await supabase
        .from("formularios")
        .update({
          usuario_nome: nome,
          usuario_email: email,
          usuario_telefone: telefone,
          corretor_id: corretorId,
          dados_completos: dadosCompletos,
          updated_at: new Date().toISOString(),
        })
        .eq("session_id", sessionId);

      if (updateError) {
        console.error("Erro ao atualizar formulário:", updateError.code);
        throw updateError;
      }
    } else {
      // Criar novo registro
      const { error: insertError } = await supabase
        .from("formularios")
        .insert({
          session_id: sessionId,
          usuario_nome: nome,
          usuario_email: email,
          usuario_telefone: telefone,
          corretor_id: corretorId,
          dados_completos: dadosCompletos,
          status: "em_andamento",
        });

      if (insertError) {
        console.error("Erro ao criar formulário:", insertError.code);
        throw insertError;
      }
    }

    // Enviar email APENAS no primeiro salvamento
    if (shouldSendEmail) {
      try {
        const appUrl = Deno.env.get("APP_URL") || "https://seu-app.lovable.app";
        const resumeLink = `${appUrl}/inicio?session=${sessionId}`;

        await resend.emails.send({
          from: "Gerador de Contratos <onboarding@resend.dev>",
          to: [email],
          subject: "Link para Continuar seu Contrato",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h1 style="color: #333;">Olá, ${nome}!</h1>
              
              <p style="font-size: 16px; color: #555;">
                Salvamos o progresso do seu formulário de contrato de compra e venda.
              </p>
              
              <p style="font-size: 16px; color: #555;">
                Você pode retomar de onde parou clicando no botão abaixo:
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resumeLink}" 
                   style="background-color: #4F46E5; color: white; padding: 14px 28px; 
                          text-decoration: none; border-radius: 6px; font-weight: bold;
                          display: inline-block;">
                  Continuar Formulário
                </a>
              </div>
              
              <p style="font-size: 14px; color: #888;">
                Ou copie e cole este link no seu navegador:<br>
                <a href="${resumeLink}" style="color: #4F46E5;">${resumeLink}</a>
              </p>
              
              <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
              
              <p style="font-size: 12px; color: #aaa;">
                Este email foi enviado automaticamente pelo sistema de geração de contratos.
              </p>
            </div>
          `,
        });

        console.log("✅ Email de retomada enviado (primeira vez)");
      } catch (emailError) {
        console.error("❌ Erro ao enviar email:", emailError);
        // Não bloquear salvamento se email falhar
      }
    } else {
      console.log("ℹ️ Email já enviado anteriormente, pulando envio");
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Progresso salvo e email enviado com sucesso",
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Erro na função save-progress:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);
