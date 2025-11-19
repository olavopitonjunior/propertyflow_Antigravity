import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface ContractEmailRequest {
  nome: string;
  email: string;
  telefone: string;
  sessionId: string;
  dadosCompletos: any;
  webhookUrl?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { nome, email, telefone, sessionId, dadosCompletos, webhookUrl }: ContractEmailRequest = await req.json();

    console.log("Processando contrato para:", email);

    // Enviar email com os detalhes do contrato
    const emailResponse = await resend.emails.send({
      from: "Contratos <onboarding@resend.dev>",
      to: [email],
      subject: "Seu Contrato foi Gerado com Sucesso!",
      html: `
        <h1>Olá, ${nome}!</h1>
        <p>Seu contrato foi gerado com sucesso.</p>
        <p><strong>Detalhes:</strong></p>
        <ul>
          <li>Nome: ${nome}</li>
          <li>Email: ${email}</li>
          <li>Telefone: ${telefone}</li>
          <li>ID da Sessão: ${sessionId}</li>
        </ul>
        <p>Em breve você receberá mais informações sobre o processamento do seu contrato.</p>
        <p>Atenciosamente,<br>Equipe de Contratos</p>
      `,
    });

    console.log("Email enviado com sucesso:", emailResponse);

    // Se houver webhook URL, enviar os dados
    let webhookResponse = null;
    if (webhookUrl) {
      console.log("Enviando dados para webhook:", webhookUrl);
      try {
        const response = await fetch(webhookUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nome,
            email,
            telefone,
            sessionId,
            dadosCompletos,
            timestamp: new Date().toISOString(),
          }),
        });

        if (response.ok) {
          webhookResponse = { success: true, status: response.status };
          console.log("Webhook enviado com sucesso");
        } else {
          console.error("Erro no webhook:", response.status);
          webhookResponse = { success: false, status: response.status };
        }
      } catch (webhookError) {
        console.error("Erro ao enviar webhook:", webhookError);
        webhookResponse = { success: false, error: String(webhookError) };
      }
    }

    return new Response(
      JSON.stringify({ 
        email: emailResponse, 
        webhook: webhookResponse 
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Erro na função send-contract-email:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
