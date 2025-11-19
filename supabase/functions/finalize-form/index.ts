import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@4.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface FinalizeRequest {
  sessionId: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { sessionId }: FinalizeRequest = await req.json();
    console.log("🎯 Finalizando formulário:", sessionId);

    // 1. Buscar formulário
    const { data: formulario, error: formError } = await supabase
      .from("formularios")
      .select("*")
      .eq("session_id", sessionId)
      .single();

    if (formError || !formulario) {
      console.error("❌ Formulário não encontrado:", formError);
      return new Response(
        JSON.stringify({ error: "Formulário não encontrado" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const dadosCompletos = formulario.dados_completos as any;
    console.log("📦 Dados completos recebidos");

    // 2. Criar ou atualizar corretor
    let corretorId = formulario.corretor_id;
    if (!corretorId && dadosCompletos.corretor) {
      const { data: corretor, error: corretorError } = await supabase
        .from("corretores")
        .upsert({
          nome: dadosCompletos.corretor.nome,
          email: dadosCompletos.corretor.email,
          telefone: dadosCompletos.corretor.telefone,
          cpf: dadosCompletos.corretor.cpf,
          creci: dadosCompletos.corretor.creci,
          banco: dadosCompletos.corretor.banco,
          agencia: dadosCompletos.corretor.agencia,
          conta: dadosCompletos.corretor.conta,
          tipo_conta: dadosCompletos.corretor.tipoConta,
          pix: dadosCompletos.corretor.pix,
        }, { onConflict: 'email' })
        .select()
        .single();

      if (corretorError) {
        console.error("❌ Erro ao criar corretor:", corretorError);
      } else {
        corretorId = corretor.id;
        console.log("✅ Corretor criado:", corretorId);
      }
    }

    // 3. Criar contrato
    const contrato = dadosCompletos.contrato || {};
    const { data: contratoData, error: contratoError } = await supabase
      .from("contratos")
      .insert({
        corretor_id: corretorId,
        codigo_proposta: formulario.codigo_proposta,
        status: 'finalizado',
        data_preferencia: contrato.dataPreferencia,
        incluso_no_preco: contrato.inclusoPreco,
        ocupacao_atual: contrato.ocupacaoAtual,
        contrato_locacao: contrato.contratoLocacao,
        entrega_posse: contrato.entregaPosse,
        outro_momento_entrega: contrato.outroMomentoEntrega,
        situacao_condominio: contrato.situacaoCondominio,
        quantidade_vagas: contrato.quantidadeVagas ? parseInt(contrato.quantidadeVagas) : null,
        tipo_vaga: contrato.tipoVaga,
        atualizacao_monetaria: contrato.atualizacaoMonetaria,
        tipo_foro: contrato.tipoForo,
        observacoes: contrato.observacoesGerais,
        multa_penal_moratoria: contrato.multaPenalMoratoria,
        juros_mensais_atraso: contrato.jurosMensaisAtraso,
        prazo_atraso_rescisao: contrato.prazoAtrasoRescisao,
        multa_cominatoria_diaria: contrato.multaCominatoriaDiaria,
        base_calculo_multa_rescisoria: contrato.baseCalculoMultaRescisoria,
        prazo_multa_rescisoria: contrato.prazoMultaRescisoria,
        multa_penal_compensatoria: contrato.multaPenalCompensatoria,
      })
      .select()
      .single();

    if (contratoError) {
      console.error("❌ Erro ao criar contrato:", contratoError);
      throw new Error("Erro ao criar contrato");
    }

    console.log("✅ Contrato criado:", contratoData.id);

    // 4. Criar imóveis
    const imoveis = dadosCompletos.imoveis || [];
    for (const imovel of imoveis) {
      const { error: imovelError } = await supabase
        .from("imoveis")
        .insert({
          contrato_id: contratoData.id,
          endereco: imovel.endereco,
          numero: imovel.numero,
          complemento: imovel.complemento,
          bairro: imovel.bairro,
          cidade: imovel.cidade,
          estado: imovel.estado,
          cep: imovel.cep,
          matricula: imovel.matricula,
          contribuinte: imovel.contribuinte,
          cartorio: imovel.cartorio,
          descricao: imovel.descricao,
          status_propriedade: dadosCompletos.statusPropriedade?.status,
          outro_status_descricao: dadosCompletos.statusPropriedade?.outroStatusDescricao,
          saldo_devedor: dadosCompletos.statusPropriedade?.saldoDevedor,
          debitos_imovel: dadosCompletos.debitos?.debitosImovel || [],
          debitos_consumo: dadosCompletos.debitos?.debitosConsumo || [],
          outros_debitos: dadosCompletos.debitos?.outrosDebitos,
          vaga_registro_separado: imovel.vagaRegistroSeparado,
        });

      if (imovelError) {
        console.error("❌ Erro ao criar imóvel:", imovelError);
      } else {
        console.log("✅ Imóvel criado");
      }
    }

    // 5. Criar vendedores
    const vendedores = dadosCompletos.vendedores || [];
    for (const vendedor of vendedores) {
      const { error: vendedorError } = await supabase
        .from("vendedores")
        .insert({
          contrato_id: contratoData.id,
          tipo_pessoa: vendedor.tipoPessoa,
          nome: vendedor.nome,
          cpf: vendedor.cpf,
          rg: vendedor.rg,
          nacionalidade: vendedor.nacionalidade,
          estado_civil: vendedor.estadoCivil,
          profissao: vendedor.profissao,
          data_nascimento: vendedor.dataNascimento,
          razao_social: vendedor.razaoSocial,
          cnpj: vendedor.cnpj,
          representante_dados: vendedor.representante,
          email: vendedor.email,
          telefone: vendedor.telefone,
          cep: vendedor.cep,
          logradouro: vendedor.logradouro,
          numero: vendedor.numero,
          complemento: vendedor.complemento,
          cidade: vendedor.cidade,
          uf: vendedor.uf,
          cep_empresa: vendedor.cepEmpresa,
          logradouro_empresa: vendedor.logradouroEmpresa,
          numero_empresa: vendedor.numeroEmpresa,
          complemento_empresa: vendedor.complementoEmpresa,
          cidade_empresa: vendedor.cidadeEmpresa,
          uf_empresa: vendedor.ufEmpresa,
          conjuge_dados: vendedor.conjuge,
          procurador_dados: vendedor.procurador,
          tem_procurador: vendedor.temProcurador,
        });

      if (vendedorError) {
        console.error("❌ Erro ao criar vendedor:", vendedorError);
      } else {
        console.log("✅ Vendedor criado");
      }
    }

    // 6. Criar compradores
    const compradores = dadosCompletos.compradores || [];
    for (const comprador of compradores) {
      const { error: compradorError } = await supabase
        .from("compradores")
        .insert({
          contrato_id: contratoData.id,
          tipo_pessoa: comprador.tipoPessoa,
          nome: comprador.nome,
          cpf: comprador.cpf,
          rg: comprador.rg,
          nacionalidade: comprador.nacionalidade,
          estado_civil: comprador.estadoCivil,
          profissao: comprador.profissao,
          data_nascimento: comprador.dataNascimento,
          razao_social: comprador.razaoSocial,
          cnpj: comprador.cnpj,
          representante_dados: comprador.representante,
          email: comprador.email,
          telefone: comprador.telefone,
          cep: comprador.cep,
          logradouro: comprador.logradouro,
          numero: comprador.numero,
          complemento: comprador.complemento,
          cidade: comprador.cidade,
          uf: comprador.uf,
          cep_empresa: comprador.cepEmpresa,
          logradouro_empresa: comprador.logradouroEmpresa,
          numero_empresa: comprador.numeroEmpresa,
          complemento_empresa: comprador.complementoEmpresa,
          cidade_empresa: comprador.cidadeEmpresa,
          uf_empresa: comprador.ufEmpresa,
          conjuge_dados: comprador.conjuge,
          procurador_dados: comprador.procurador,
          tem_procurador: comprador.temProcurador,
        });

      if (compradorError) {
        console.error("❌ Erro ao criar comprador:", compradorError);
      } else {
        console.log("✅ Comprador criado");
      }
    }

    // 7. Criar pagamento
    const pagamento = dadosCompletos.pagamento || {};
    const comissao = dadosCompletos.comissao || {};
    const { error: pagamentoError } = await supabase
      .from("pagamentos")
      .insert({
        contrato_id: contratoData.id,
        valor_total: pagamento.valorTotal || 0,
        valor_total_comissao: comissao.valorTotalComissao || 0,
        forma_pagamento: pagamento.formaPagamento,
        sinal_arras: pagamento.sinalArras,
        recursos_proprios_escritura: pagamento.recursosPropriosEscritura,
        fgts: pagamento.fgts,
        cessao_cota_consorcio: pagamento.cessaoCotaConsorcio,
        cessao_consorcio_descricao: pagamento.cessaoConsorcioDescricao,
        outras_formas: pagamento.outrasFormas,
        outras_formas_descricao: pagamento.outrasFormasDescricao,
        alienacao_fiduciaria: pagamento.alienacaoFiduciaria,
        parcelas: pagamento.parcelas || [],
        comissao_percentual: comissao.percentual,
        quem_paga_comissao: comissao.quemPaga,
        outro_quem_paga: comissao.outroQuemPaga,
        quando_paga_comissao: comissao.quandoPaga,
        outro_quando_paga: comissao.outroQuandoPaga,
      });

    if (pagamentoError) {
      console.error("❌ Erro ao criar pagamento:", pagamentoError);
    } else {
      console.log("✅ Pagamento criado");
    }

    // 8. Atualizar formulário
    const { error: updateError } = await supabase
      .from("formularios")
      .update({
        status: 'finalizado',
        contrato_id: contratoData.id,
        corretor_id: corretorId,
      })
      .eq("id", formulario.id);

    if (updateError) {
      console.error("❌ Erro ao atualizar formulário:", updateError);
    }

    // 9. Enviar email de confirmação
    try {
      const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
      const { data: config } = await supabase
        .from("system_config")
        .select("emails_notificacao")
        .single();

      const emailsDestino = config?.emails_notificacao || [];
      
      if (emailsDestino.length > 0) {
        await resend.emails.send({
          from: "Contratos <onboarding@resend.dev>",
          to: emailsDestino,
          subject: "✅ Novo Formulário Finalizado",
          html: `
            <h2>Formulário finalizado com sucesso!</h2>
            <p><strong>Código:</strong> ${formulario.codigo_proposta || sessionId}</p>
            <p><strong>Corretor:</strong> ${formulario.usuario_nome}</p>
            <p><strong>Email:</strong> ${formulario.usuario_email}</p>
            <p>Acesse o sistema para visualizar os detalhes completos.</p>
          `,
        });
        console.log("✅ Email de confirmação enviado");
      }
    } catch (emailError) {
      console.error("⚠️ Erro ao enviar email:", emailError);
    }

    console.log("✅ Formulário finalizado com sucesso!");

    return new Response(
      JSON.stringify({ success: true, contratoId: contratoData.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("❌ Erro ao finalizar formulário:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);
