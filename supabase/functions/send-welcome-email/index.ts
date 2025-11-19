import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@4.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.76.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

// Criar cliente Supabase
const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface WelcomeEmailRequest {
  email: string;
  nome: string;
  sessionId: string;
  link: string;
}

interface Formulario {
  session_id: string;
  codigo_proposta: string | null;
  status: string;
  dados_completos: any;
  created_at: string;
}

async function buscarFormulariosRecentes(email: string): Promise<Formulario[]> {
  try {
    const { data, error } = await supabase
      .from('formularios')
      .select('session_id, codigo_proposta, status, dados_completos, created_at')
      .eq('usuario_email', email)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      console.error("Erro ao buscar formulários:", error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Erro ao buscar formulários recentes:", error);
    return [];
  }
}

function formatarEndereco(dadosCompletos: any): string {
  if (!dadosCompletos || !dadosCompletos.imoveis || dadosCompletos.imoveis.length === 0) {
    return "Endereço não preenchido";
  }

  const imovel = dadosCompletos.imoveis[0];
  const partes: string[] = [];

  if (imovel.endereco) partes.push(imovel.endereco);
  if (imovel.numero) partes.push(`nº ${imovel.numero}`);
  if (imovel.bairro) partes.push(imovel.bairro);
  
  let endereco = partes.join(", ");
  
  if (imovel.cidade && imovel.estado) {
    endereco += ` - ${imovel.cidade}/${imovel.estado}`;
  } else if (imovel.cidade) {
    endereco += ` - ${imovel.cidade}`;
  }

  return endereco || "Endereço não preenchido";
}

function formatarStatus(status: string): { label: string; color: string; bgcolor: string } {
  const statusMap: Record<string, { label: string; color: string; bgcolor: string }> = {
    'em_andamento': { label: '🟡 Em Andamento', color: '#856404', bgcolor: '#fff3cd' },
    'finalizado': { label: '✅ Finalizado', color: '#155724', bgcolor: '#d4edda' },
    'rascunho': { label: '📝 Rascunho', color: '#383d41', bgcolor: '#e2e3e5' },
  };

  return statusMap[status] || { label: '⚪ Desconhecido', color: '#666', bgcolor: '#f0f0f0' };
}

function gerarHTMLFormularios(formularios: Formulario[], appUrl: string): string {
  if (formularios.length === 0) {
    return `
      <div style="background: #f0f0f0; padding: 15px; border-radius: 5px; text-align: center; color: #666; margin: 20px 0;">
        <p style="margin: 0;">Nenhum formulário anterior encontrado.</p>
      </div>
    `;
  }

  const linhas = formularios.map((form, index) => {
    const statusInfo = formatarStatus(form.status);
    const endereco = formatarEndereco(form.dados_completos);
    const codigo = form.codigo_proposta || form.session_id.substring(0, 8);
    const link = `${appUrl}/formulario/${form.session_id}`;
    
    // Alternar cores de linha
    const bgColor = index % 2 === 0 ? '#ffffff' : '#f9f9f9';

    return `
      <tr style="background: ${bgColor};">
        <td style="padding: 12px 15px; border-bottom: 1px solid #ddd; font-family: monospace; font-size: 12px;">
          ${codigo}
        </td>
        <td style="padding: 12px 15px; border-bottom: 1px solid #ddd;">
          <span style="background: ${statusInfo.bgcolor}; color: ${statusInfo.color}; padding: 4px 8px; border-radius: 3px; font-size: 12px; font-weight: 500;">
            ${statusInfo.label}
          </span>
        </td>
        <td style="padding: 12px 15px; border-bottom: 1px solid #ddd; font-size: 13px; color: #555;">
          ${endereco}
        </td>
        <td style="padding: 12px 15px; border-bottom: 1px solid #ddd; text-align: center;">
          <a href="${link}" style="background: #667eea; color: white; padding: 6px 12px; text-decoration: none; border-radius: 4px; font-size: 12px; display: inline-block;">
            Continuar
          </a>
        </td>
      </tr>
    `;
  }).join('');

  return `
    <div style="overflow-x: auto; margin: 20px 0;">
      <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 5px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
        <thead>
          <tr style="background: #667eea; color: white;">
            <th style="padding: 12px 15px; text-align: left; font-weight: 600; font-size: 13px;">Código</th>
            <th style="padding: 12px 15px; text-align: left; font-weight: 600; font-size: 13px;">Status</th>
            <th style="padding: 12px 15px; text-align: left; font-weight: 600; font-size: 13px;">Endereço</th>
            <th style="padding: 12px 15px; text-align: center; font-weight: 600; font-size: 13px;">Ação</th>
          </tr>
        </thead>
        <tbody>
          ${linhas}
        </tbody>
      </table>
    </div>
  `;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, nome, sessionId, link }: WelcomeEmailRequest = await req.json();

    console.log("Enviando email de boas-vindas para:", email);

    // Buscar formulários recentes do mesmo email
    const formularios = await buscarFormulariosRecentes(email);
    console.log(`Encontrados ${formularios.length} formulários para ${email}`);

    // Gerar HTML da tabela de formulários
    const appUrl = Deno.env.get("APP_URL") || "http://localhost:8080";
    const tabelaFormularios = gerarHTMLFormularios(formularios, appUrl);

    const emailResponse = await resend.emails.send({
      from: "Contratos <onboarding@resend.dev>",
      to: [email],
      subject: "Seu formulário de contrato foi iniciado! ✅",
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 650px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
              .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
              .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
              .session-id { background: #e9ecef; padding: 10px; border-radius: 5px; font-family: monospace; margin: 10px 0; }
              .divider { height: 1px; background: linear-gradient(to right, transparent, #ccc, transparent); margin: 30px 0; }
              .section-title { color: #667eea; font-size: 18px; font-weight: 600; margin-bottom: 15px; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>🎉 Formulário Iniciado!</h1>
              </div>
              <div class="content">
                <p><strong>Olá, ${nome}!</strong></p>
                
                <p>Seu formulário de contrato foi criado com sucesso e está pronto para ser preenchido.</p>
                
                <p><strong>📋 ID da Sessão:</strong></p>
                <div class="session-id">${sessionId}</div>
                
                <p>Você pode retornar a qualquer momento para continuar o preenchimento. Seus dados serão salvos automaticamente.</p>
                
                <div style="text-align: center;">
                  <a href="${link}" class="button">Continuar Preenchimento</a>
                </div>
                
                <div class="divider"></div>
                
                <div class="section-title">📋 Seus Formulários Recentes</div>
                <p>Veja abaixo todos os formulários que você iniciou. Clique em "Continuar" para retomar o preenchimento:</p>
                
                ${tabelaFormularios}
                
                <div class="divider"></div>
                
                <p><strong>💡 Dicas importantes:</strong></p>
                <ul>
                  <li>Seus dados são salvos automaticamente a cada 3 segundos</li>
                  <li>Você pode compartilhar este link com outras pessoas autorizadas</li>
                  <li>Mantenha este email para referência futura</li>
                </ul>
              </div>
              <div class="footer">
                <p>Este é um email automático. Por favor, não responda.</p>
              </div>
            </div>
          </body>
        </html>
      `,
    });

    console.log("Email de boas-vindas enviado com sucesso:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Erro ao enviar email de boas-vindas:", error);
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
