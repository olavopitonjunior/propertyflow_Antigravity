import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from "docx";
import { saveAs } from "file-saver";

interface ExportData {
  corretor: any;
  imovelPagamento: any;
  partes: any;
  detalhesNegocio: any;
  documentos?: any[];
}

export const exportToPDF = async (data: ExportData, sessionId: string) => {
  const doc = new jsPDF();
  let yPosition = 20;

  // Título
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("CONTRATO DE COMPRA E VENDA DE IMÓVEL", 105, yPosition, { align: "center" });
  yPosition += 15;

  // Dados do Corretor
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("1. DADOS DO CORRETOR", 20, yPosition);
  yPosition += 10;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Nome: ${data.corretor?.nome || '-'}`, 20, yPosition);
  yPosition += 7;
  doc.text(`CPF: ${data.corretor?.cpf || '-'}`, 20, yPosition);
  yPosition += 7;
  doc.text(`RG: ${data.corretor?.rg || '-'}`, 20, yPosition);
  yPosition += 7;
  doc.text(`CRECI: ${data.corretor?.creci || '-'}`, 20, yPosition);
  yPosition += 7;
  doc.text(`Email: ${data.corretor?.email || '-'}`, 20, yPosition);
  yPosition += 7;
  doc.text(`Telefone: ${data.corretor?.telefone || '-'}`, 20, yPosition);
  yPosition += 10;

  if (data.corretor?.banco || data.corretor?.agencia || data.corretor?.contaCorrente) {
    doc.text("Dados Bancários:", 20, yPosition);
    yPosition += 7;
    doc.text(`Banco: ${data.corretor.banco || '-'}`, 25, yPosition);
    yPosition += 6;
    doc.text(`Agência: ${data.corretor.agencia || '-'}`, 25, yPosition);
    yPosition += 6;
    const conta = data.corretor.contaCorrente ? `${data.corretor.contaCorrente}-${data.corretor.digito || ''}` : '-';
    doc.text(`Conta: ${conta}`, 25, yPosition);
    yPosition += 6;
    if (data.corretor.pix) {
      doc.text(`PIX: ${data.corretor.pix}`, 25, yPosition);
      yPosition += 6;
    }
  }
  yPosition += 10;

  // Imóveis
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("2. IMÓVEIS", 20, yPosition);
  yPosition += 10;

  const imoveis = data.imovelPagamento?.imoveis || [];
  imoveis.forEach((imovel: any, idx: number) => {
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`Imóvel ${idx + 1}:`, 20, yPosition);
    yPosition += 7;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Descrição: ${imovel.descricao || '-'}`, 25, yPosition);
    yPosition += 6;
    doc.text(`Matrícula: ${imovel.matricula || '-'}`, 25, yPosition);
    yPosition += 6;
    doc.text(`Cartório: ${imovel.cartorio || '-'}`, 25, yPosition);
    yPosition += 6;
    doc.text(`Endereço: ${imovel.endereco || '-'}, ${imovel.numero || '-'}`, 25, yPosition);
    yPosition += 6;
    doc.text(`Cidade: ${imovel.cidade || '-'} - ${imovel.estado || '-'}`, 25, yPosition);
    yPosition += 10;

    if (yPosition > 250) {
      doc.addPage();
      yPosition = 20;
    }
  });

  // Vendedores
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("3. VENDEDORES", 20, yPosition);
  yPosition += 10;

  const vendedores = data.partes?.vendedores || [];
  vendedores.forEach((v: any, idx: number) => {
    if (yPosition > 240) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    const nome = v.dados?.nome || v.dados?.razaoSocial || '-';
    const tipo = v.tipo === 'fisica' ? 'Pessoa Física' : 'Pessoa Jurídica';
    doc.text(`Vendedor ${idx + 1}: ${nome} (${tipo})`, 20, yPosition);
    yPosition += 8;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    if (v.tipo === 'fisica') {
      doc.text(`CPF: ${v.dados?.cpf || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`RG: ${v.dados?.rg || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Nacionalidade: ${v.dados?.nacionalidade || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Estado Civil: ${v.dados?.estadoCivil || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Profissão: ${v.dados?.profissao || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Email: ${v.dados?.email || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Telefone: ${v.dados?.telefone || '-'}`, 25, yPosition);
      yPosition += 6;
      
      if (v.dados?.cep) {
        doc.text(`Endereço: ${v.dados.logradouro || '-'}, ${v.dados.numero || '-'}`, 25, yPosition);
        yPosition += 6;
        doc.text(`Bairro: ${v.dados.bairro || '-'}, ${v.dados.cidade || '-'}/${v.dados.uf || '-'}`, 25, yPosition);
        yPosition += 6;
        doc.text(`CEP: ${v.dados.cep}`, 25, yPosition);
        yPosition += 6;
      }

      if (v.dados?.conjuge_dados?.nome) {
        doc.text(`Cônjuge: ${v.dados.conjuge_dados.nome}`, 25, yPosition);
        yPosition += 6;
        doc.text(`CPF do Cônjuge: ${v.dados.conjuge_dados.cpf || '-'}`, 25, yPosition);
        yPosition += 6;
      }

      if (v.dados?.procurador_dados?.nome) {
        doc.text(`Procurador: ${v.dados.procurador_dados.nome}`, 25, yPosition);
        yPosition += 6;
      }
    } else {
      doc.text(`CNPJ: ${v.dados?.cnpj || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Razão Social: ${v.dados?.razaoSocial || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Email: ${v.dados?.email || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Telefone: ${v.dados?.telefone || '-'}`, 25, yPosition);
      yPosition += 6;

      if (v.dados?.representante_dados?.nome) {
        doc.text(`Representante Legal: ${v.dados.representante_dados.nome}`, 25, yPosition);
        yPosition += 6;
        doc.text(`CPF: ${v.dados.representante_dados.cpf || '-'}`, 25, yPosition);
        yPosition += 6;
      }
    }
    yPosition += 8;
  });

  yPosition += 5;

  // Compradores
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("4. COMPRADORES", 20, yPosition);
  yPosition += 10;

  const compradores = data.partes?.compradores || [];
  compradores.forEach((c: any, idx: number) => {
    if (yPosition > 240) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    const nome = c.dados?.nome || c.dados?.razaoSocial || '-';
    const tipo = c.tipo === 'fisica' ? 'Pessoa Física' : 'Pessoa Jurídica';
    doc.text(`Comprador ${idx + 1}: ${nome} (${tipo})`, 20, yPosition);
    yPosition += 8;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    if (c.tipo === 'fisica') {
      doc.text(`CPF: ${c.dados?.cpf || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`RG: ${c.dados?.rg || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Nacionalidade: ${c.dados?.nacionalidade || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Estado Civil: ${c.dados?.estadoCivil || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Profissão: ${c.dados?.profissao || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Email: ${c.dados?.email || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Telefone: ${c.dados?.telefone || '-'}`, 25, yPosition);
      yPosition += 6;
      
      if (c.dados?.cep) {
        doc.text(`Endereço: ${c.dados.logradouro || '-'}, ${c.dados.numero || '-'}`, 25, yPosition);
        yPosition += 6;
        doc.text(`Bairro: ${c.dados.bairro || '-'}, ${c.dados.cidade || '-'}/${c.dados.uf || '-'}`, 25, yPosition);
        yPosition += 6;
        doc.text(`CEP: ${c.dados.cep}`, 25, yPosition);
        yPosition += 6;
      }

      if (c.dados?.conjuge_dados?.nome) {
        doc.text(`Cônjuge: ${c.dados.conjuge_dados.nome}`, 25, yPosition);
        yPosition += 6;
        doc.text(`CPF do Cônjuge: ${c.dados.conjuge_dados.cpf || '-'}`, 25, yPosition);
        yPosition += 6;
      }

      if (c.dados?.procurador_dados?.nome) {
        doc.text(`Procurador: ${c.dados.procurador_dados.nome}`, 25, yPosition);
        yPosition += 6;
      }
    } else {
      doc.text(`CNPJ: ${c.dados?.cnpj || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Razão Social: ${c.dados?.razaoSocial || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Email: ${c.dados?.email || '-'}`, 25, yPosition);
      yPosition += 6;
      doc.text(`Telefone: ${c.dados?.telefone || '-'}`, 25, yPosition);
      yPosition += 6;

      if (c.dados?.representante_dados?.nome) {
        doc.text(`Representante Legal: ${c.dados.representante_dados.nome}`, 25, yPosition);
        yPosition += 6;
        doc.text(`CPF: ${c.dados.representante_dados.cpf || '-'}`, 25, yPosition);
        yPosition += 6;
      }
    }
    yPosition += 8;
  });

  yPosition += 5;

  // Pagamento
  if (yPosition > 220) {
    doc.addPage();
    yPosition = 20;
  }

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("5. DADOS DE PAGAMENTO", 20, yPosition);
  yPosition += 10;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const valorTotal = data.imovelPagamento?.pagamento?.valorTotal 
    ? `R$ ${parseFloat(data.imovelPagamento.pagamento.valorTotal).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
    : '-';
  doc.text(`Valor Total: ${valorTotal}`, 25, yPosition);
  yPosition += 7;
  doc.text(`Forma de Pagamento: ${data.imovelPagamento?.pagamento?.formaPagamento || '-'}`, 25, yPosition);
  yPosition += 10;

  // Composição do pagamento
  if (data.imovelPagamento?.pagamento) {
    const pag = data.imovelPagamento.pagamento;
    doc.text("Composição do Pagamento:", 25, yPosition);
    yPosition += 7;

    if (pag.sinalArras) {
      doc.text(`• Sinal/Arras: R$ ${parseFloat(pag.sinalArras).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 30, yPosition);
      yPosition += 6;
    }
    if (pag.recursosProprios) {
      doc.text(`• Recursos Próprios na Escritura: R$ ${parseFloat(pag.recursosProprios).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 30, yPosition);
      yPosition += 6;
    }
    if (pag.alienacaoFiduciaria) {
      doc.text(`• Alienação Fiduciária: R$ ${parseFloat(pag.alienacaoFiduciaria).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 30, yPosition);
      yPosition += 6;
    }
    if (pag.fgts) {
      doc.text(`• FGTS: R$ ${parseFloat(pag.fgts).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 30, yPosition);
      yPosition += 6;
    }
    if (pag.cessaoCotaConsorcio) {
      doc.text(`• Cessão Cota Consórcio: R$ ${parseFloat(pag.cessaoCotaConsorcio).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 30, yPosition);
      yPosition += 6;
      if (pag.cessaoConsorcioDescricao) {
        doc.text(`  Descrição: ${pag.cessaoConsorcioDescricao}`, 30, yPosition);
        yPosition += 6;
      }
    }
    if (pag.outrasFormas) {
      doc.text(`• Outras Formas: R$ ${parseFloat(pag.outrasFormas).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 30, yPosition);
      yPosition += 6;
      if (pag.outrasFormasDescricao) {
        doc.text(`  Descrição: ${pag.outrasFormasDescricao}`, 30, yPosition);
        yPosition += 6;
      }
    }

    // Parcelas
    if (pag.parcelas && pag.parcelas.length > 0) {
      yPosition += 5;
      doc.text("Parcelamento:", 25, yPosition);
      yPosition += 7;
      pag.parcelas.forEach((parcela: any, idx: number) => {
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(`• Parcela ${idx + 1}: R$ ${parseFloat(parcela.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} - Vencimento: ${parcela.vencimento || '-'}`, 30, yPosition);
        yPosition += 6;
        if (parcela.formaPagamento) {
          doc.text(`  Forma: ${parcela.formaPagamento}`, 30, yPosition);
          yPosition += 6;
        }
      });
    }
  }
  yPosition += 10;

  // Detalhes do Negócio
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("6. CLÁUSULAS E CONDIÇÕES DO NEGÓCIO", 20, yPosition);
  yPosition += 10;

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Ocupação Atual: ${data.detalhesNegocio?.ocupacaoAtual || '-'}`, 25, yPosition);
  yPosition += 7;
  
  if (data.detalhesNegocio?.contratoLocacao) {
    doc.text(`Contrato de Locação: ${data.detalhesNegocio.contratoLocacao}`, 25, yPosition);
    yPosition += 7;
  }

  doc.text(`Entrega da Posse: ${data.detalhesNegocio?.entregaPosse || '-'}`, 25, yPosition);
  yPosition += 7;

  if (data.detalhesNegocio?.dataPreferencia) {
    doc.text(`Data de Preferência: ${data.detalhesNegocio.dataPreferencia}`, 25, yPosition);
    yPosition += 7;
  }

  if (data.detalhesNegocio?.outroMomentoEntrega) {
    doc.text(`Outro Momento: ${data.detalhesNegocio.outroMomentoEntrega}`, 25, yPosition);
    yPosition += 7;
  }

  if (data.detalhesNegocio?.inclusoNoPreco) {
    doc.text(`Incluso no Preço: ${data.detalhesNegocio.inclusoNoPreco}`, 25, yPosition);
    yPosition += 7;
  }

  if (data.detalhesNegocio?.situacaoCondominio) {
    doc.text(`Situação do Condomínio: ${data.detalhesNegocio.situacaoCondominio}`, 25, yPosition);
    yPosition += 7;
  }

  if (data.detalhesNegocio?.quantidadeVagas) {
    doc.text(`Vagas de Garagem: ${data.detalhesNegocio.quantidadeVagas} (${data.detalhesNegocio.tipoVaga || '-'})`, 25, yPosition);
    yPosition += 7;
  }

  doc.text(`Multa Penal Moratória: ${data.detalhesNegocio?.multaPenalMoratoria || 2}%`, 25, yPosition);
  yPosition += 7;
  doc.text(`Multa Penal Compensatória: ${data.detalhesNegocio?.multaPenalCompensatoria || 20}%`, 25, yPosition);
  yPosition += 7;
  doc.text(`Juros Mensais de Atraso: ${data.detalhesNegocio?.jurosMensaisAtraso || 1}%`, 25, yPosition);
  yPosition += 7;
  doc.text(`Multa Cominatória Diária: R$ ${data.detalhesNegocio?.multaCominatoriaDiaria || 100}`, 25, yPosition);
  yPosition += 7;
  doc.text(`Atualização Monetária: ${data.detalhesNegocio?.atualizacaoMonetaria || 'IGPM'}`, 25, yPosition);
  yPosition += 7;
  doc.text(`Foro: ${data.detalhesNegocio?.tipoForo || '-'}`, 25, yPosition);
  yPosition += 15;

  // Status da Propriedade
  if (data.imovelPagamento?.statusPropriedade) {
    if (yPosition > 220) {
      doc.addPage();
      yPosition = 20;
    }
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("7. STATUS DA PROPRIEDADE", 20, yPosition);
    yPosition += 10;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Situação: ${data.imovelPagamento.statusPropriedade.statusPropriedade || '-'}`, 25, yPosition);
    yPosition += 7;
    if (data.imovelPagamento.statusPropriedade.saldoDevedor) {
      doc.text(`Saldo Devedor: R$ ${parseFloat(data.imovelPagamento.statusPropriedade.saldoDevedor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 25, yPosition);
      yPosition += 7;
    }
    if (data.imovelPagamento.statusPropriedade.outroStatusDescricao) {
      doc.text(`Descrição: ${data.imovelPagamento.statusPropriedade.outroStatusDescricao}`, 25, yPosition);
      yPosition += 7;
    }
    yPosition += 10;
  }

  // Débitos
  if (data.imovelPagamento?.debitos) {
    if (yPosition > 220) {
      doc.addPage();
      yPosition = 20;
    }
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("8. DÉBITOS", 20, yPosition);
    yPosition += 10;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    const debitosImovel = data.imovelPagamento.debitos.debitosImovel?.filter((d: any) => d.selecionado) || [];
    if (debitosImovel.length > 0) {
      doc.text("Débitos do Imóvel:", 25, yPosition);
      yPosition += 7;
      debitosImovel.forEach((d: any) => {
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(`• ${d.tipo}: R$ ${parseFloat(d.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}${d.especificacao ? ' - ' + d.especificacao : ''}`, 30, yPosition);
        yPosition += 6;
      });
      yPosition += 3;
    }

    const debitosConsumo = data.imovelPagamento.debitos.debitosConsumo?.filter((d: any) => d.selecionado) || [];
    if (debitosConsumo.length > 0) {
      doc.text("Débitos de Consumo:", 25, yPosition);
      yPosition += 7;
      debitosConsumo.forEach((d: any) => {
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(`• ${d.tipo}: R$ ${parseFloat(d.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 30, yPosition);
        yPosition += 6;
      });
      yPosition += 3;
    }

    if (data.imovelPagamento.debitos.outrosDebitos) {
      doc.text(`Outros Débitos: ${data.imovelPagamento.debitos.outrosDebitos}`, 25, yPosition);
      yPosition += 7;
    }
    yPosition += 10;
  }

  // Comissão
  if (data.imovelPagamento?.comissao) {
    if (yPosition > 220) {
      doc.addPage();
      yPosition = 20;
    }
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("9. COMISSÃO", 20, yPosition);
    yPosition += 10;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Valor Total: R$ ${parseFloat(data.imovelPagamento.comissao.valorTotalComissao || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 25, yPosition);
    yPosition += 7;
    doc.text(`Percentual: ${data.imovelPagamento.comissao.comissaoPercentual || 0}%`, 25, yPosition);
    yPosition += 7;
    doc.text(`Quem Paga: ${data.imovelPagamento.comissao.quemPagaComissao || '-'}`, 25, yPosition);
    yPosition += 7;
    doc.text(`Quando Paga: ${data.imovelPagamento.comissao.quandoPagaComissao || '-'}`, 25, yPosition);
    yPosition += 15;
  }

  // Observações
  if (data.detalhesNegocio?.observacoes) {
    if (yPosition > 220) {
      doc.addPage();
      yPosition = 20;
    }
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("10. OBSERVAÇÕES GERAIS", 20, yPosition);
    yPosition += 10;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const obs = data.detalhesNegocio.observacoes;
    const obsLines = doc.splitTextToSize(obs, 170);
    obsLines.forEach((line: string) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(line, 25, yPosition);
      yPosition += 6;
    });
    yPosition += 10;
  }

  // Documentos anexados
  if (data.documentos && data.documentos.length > 0) {
    yPosition += 15;
    if (yPosition > 220) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("7. DOCUMENTOS ANEXADOS", 20, yPosition);
    yPosition += 10;

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    data.documentos.forEach((doc_item: any) => {
      doc.text(`• ${doc_item.name}`, 25, yPosition);
      yPosition += 6;

      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
    });
  }

  // Salvar
  doc.save(`contrato_${sessionId}.pdf`);
};

export const exportToDOCX = async (data: ExportData, sessionId: string) => {
  const children: any[] = [];

  // Título
  children.push(
    new Paragraph({
      text: "CONTRATO DE COMPRA E VENDA DE IMÓVEL",
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  // Dados do Corretor
  children.push(
    new Paragraph({
      text: "1. DADOS DO CORRETOR",
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 200 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "Nome: ", bold: true }),
        new TextRun(data.corretor?.nome || '-'),
      ],
      spacing: { after: 100 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "CPF: ", bold: true }),
        new TextRun(data.corretor?.cpf || '-'),
      ],
      spacing: { after: 100 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "RG: ", bold: true }),
        new TextRun(data.corretor?.rg || '-'),
      ],
      spacing: { after: 100 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "CRECI: ", bold: true }),
        new TextRun(data.corretor?.creci || '-'),
      ],
      spacing: { after: 100 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "Email: ", bold: true }),
        new TextRun(data.corretor?.email || '-'),
      ],
      spacing: { after: 100 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "Telefone: ", bold: true }),
        new TextRun(data.corretor?.telefone || '-'),
      ],
      spacing: { after: 200 },
    })
  );

  if (data.corretor?.banco || data.corretor?.agencia || data.corretor?.contaCorrente) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: "Dados Bancários", bold: true })],
        spacing: { before: 100, after: 100 },
      })
    );

    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Banco: ", bold: true }),
          new TextRun(data.corretor.banco || '-'),
        ],
        spacing: { after: 80 },
      })
    );

    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Agência: ", bold: true }),
          new TextRun(data.corretor.agencia || '-'),
        ],
        spacing: { after: 80 },
      })
    );

    const conta = data.corretor.contaCorrente ? `${data.corretor.contaCorrente}-${data.corretor.digito || ''}` : '-';
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Conta: ", bold: true }),
          new TextRun(conta),
        ],
        spacing: { after: 80 },
      })
    );

    if (data.corretor.pix) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "PIX: ", bold: true }),
            new TextRun(data.corretor.pix),
          ],
          spacing: { after: 200 },
        })
      );
    }
  }

  // Imóveis
  children.push(
    new Paragraph({
      text: "2. IMÓVEIS",
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 200 },
    })
  );

  const imoveis = data.imovelPagamento?.imoveis || [];
  imoveis.forEach((imovel: any, idx: number) => {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: `Imóvel ${idx + 1}`, bold: true }),
        ],
        spacing: { before: 100, after: 100 },
      })
    );

    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Descrição: ", bold: true }),
          new TextRun(imovel.descricao || '-'),
        ],
        spacing: { after: 80 },
      })
    );

    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Matrícula: ", bold: true }),
          new TextRun(imovel.matricula || '-'),
        ],
        spacing: { after: 80 },
      })
    );

    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Endereço: ", bold: true }),
          new TextRun(`${imovel.endereco || '-'}, ${imovel.numero || '-'}`),
        ],
        spacing: { after: 150 },
      })
    );
  });

  // Vendedores
  children.push(
    new Paragraph({
      text: "3. VENDEDORES",
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 200 },
    })
  );

  const vendedores = data.partes?.vendedores || [];
  vendedores.forEach((v: any, idx: number) => {
    const nome = v.dados?.nome || v.dados?.razaoSocial || '-';
    const tipo = v.tipo === 'fisica' ? 'Pessoa Física' : 'Pessoa Jurídica';
    
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `Vendedor ${idx + 1}: ${nome} (${tipo})`, bold: true })],
        spacing: { before: 150, after: 100 },
      })
    );

    if (v.tipo === 'fisica') {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "CPF: ", bold: true }),
            new TextRun(v.dados?.cpf || '-'),
          ],
          spacing: { after: 80 },
        })
      );

      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "RG: ", bold: true }),
            new TextRun(v.dados?.rg || '-'),
          ],
          spacing: { after: 80 },
        })
      );

      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Estado Civil: ", bold: true }),
            new TextRun(v.dados?.estadoCivil || '-'),
          ],
          spacing: { after: 80 },
        })
      );

      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Profissão: ", bold: true }),
            new TextRun(v.dados?.profissao || '-'),
          ],
          spacing: { after: 80 },
        })
      );

      if (v.dados?.cep) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: "Endereço: ", bold: true }),
              new TextRun(`${v.dados.logradouro || '-'}, ${v.dados.numero || '-'}, ${v.dados.bairro || '-'}, ${v.dados.cidade || '-'}/${v.dados.uf || '-'} - CEP: ${v.dados.cep}`),
            ],
            spacing: { after: 80 },
          })
        );
      }

      if (v.dados?.conjuge_dados?.nome) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: "Cônjuge: ", bold: true }),
              new TextRun(`${v.dados.conjuge_dados.nome} (CPF: ${v.dados.conjuge_dados.cpf || '-'})`),
            ],
            spacing: { after: 80 },
          })
        );
      }
    } else {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "CNPJ: ", bold: true }),
            new TextRun(v.dados?.cnpj || '-'),
          ],
          spacing: { after: 80 },
        })
      );

      if (v.dados?.representante_dados?.nome) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: "Representante Legal: ", bold: true }),
              new TextRun(`${v.dados.representante_dados.nome} (CPF: ${v.dados.representante_dados.cpf || '-'})`),
            ],
            spacing: { after: 80 },
          })
        );
      }
    }
  });

  // Compradores
  children.push(
    new Paragraph({
      text: "4. COMPRADORES",
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 200 },
    })
  );

  const compradores = data.partes?.compradores || [];
  compradores.forEach((c: any, idx: number) => {
    const nome = c.dados?.nome || c.dados?.razaoSocial || '-';
    const tipo = c.tipo === 'fisica' ? 'Pessoa Física' : 'Pessoa Jurídica';
    
    children.push(
      new Paragraph({
        children: [new TextRun({ text: `Comprador ${idx + 1}: ${nome} (${tipo})`, bold: true })],
        spacing: { before: 150, after: 100 },
      })
    );

    if (c.tipo === 'fisica') {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "CPF: ", bold: true }),
            new TextRun(c.dados?.cpf || '-'),
          ],
          spacing: { after: 80 },
        })
      );

      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "RG: ", bold: true }),
            new TextRun(c.dados?.rg || '-'),
          ],
          spacing: { after: 80 },
        })
      );

      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Estado Civil: ", bold: true }),
            new TextRun(c.dados?.estadoCivil || '-'),
          ],
          spacing: { after: 80 },
        })
      );

      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Profissão: ", bold: true }),
            new TextRun(c.dados?.profissao || '-'),
          ],
          spacing: { after: 80 },
        })
      );

      if (c.dados?.cep) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: "Endereço: ", bold: true }),
              new TextRun(`${c.dados.logradouro || '-'}, ${c.dados.numero || '-'}, ${c.dados.bairro || '-'}, ${c.dados.cidade || '-'}/${c.dados.uf || '-'} - CEP: ${c.dados.cep}`),
            ],
            spacing: { after: 80 },
          })
        );
      }

      if (c.dados?.conjuge_dados?.nome) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: "Cônjuge: ", bold: true }),
              new TextRun(`${c.dados.conjuge_dados.nome} (CPF: ${c.dados.conjuge_dados.cpf || '-'})`),
            ],
            spacing: { after: 80 },
          })
        );
      }
    } else {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "CNPJ: ", bold: true }),
            new TextRun(c.dados?.cnpj || '-'),
          ],
          spacing: { after: 80 },
        })
      );

      if (c.dados?.representante_dados?.nome) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: "Representante Legal: ", bold: true }),
              new TextRun(`${c.dados.representante_dados.nome} (CPF: ${c.dados.representante_dados.cpf || '-'})`),
            ],
            spacing: { after: 80 },
          })
        );
      }
    }
  });

  // Pagamento
  children.push(
    new Paragraph({
      text: "5. DADOS DE PAGAMENTO",
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 200 },
    })
  );

  const valorTotal = data.imovelPagamento?.pagamento?.valorTotal 
    ? `R$ ${parseFloat(data.imovelPagamento.pagamento.valorTotal).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
    : '-';

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "Valor Total: ", bold: true }),
        new TextRun(valorTotal),
      ],
      spacing: { after: 100 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "Forma de Pagamento: ", bold: true }),
        new TextRun(data.imovelPagamento?.pagamento?.formaPagamento || '-'),
      ],
      spacing: { after: 200 },
    })
  );

  // Composição do pagamento
  if (data.imovelPagamento?.pagamento) {
    const pag = data.imovelPagamento.pagamento;
    
    children.push(
      new Paragraph({
        children: [new TextRun({ text: "Composição do Pagamento:", bold: true })],
        spacing: { before: 100, after: 100 },
      })
    );

    if (pag.sinalArras) {
      children.push(
        new Paragraph({
          text: `• Sinal/Arras: R$ ${parseFloat(pag.sinalArras).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          spacing: { after: 80 },
        })
      );
    }
    
    if (pag.recursosProprios) {
      children.push(
        new Paragraph({
          text: `• Recursos Próprios na Escritura: R$ ${parseFloat(pag.recursosProprios).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          spacing: { after: 80 },
        })
      );
    }

    if (pag.alienacaoFiduciaria) {
      children.push(
        new Paragraph({
          text: `• Alienação Fiduciária: R$ ${parseFloat(pag.alienacaoFiduciaria).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          spacing: { after: 80 },
        })
      );
    }

    if (pag.fgts) {
      children.push(
        new Paragraph({
          text: `• FGTS: R$ ${parseFloat(pag.fgts).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          spacing: { after: 80 },
        })
      );
    }

    if (pag.cessaoCotaConsorcio) {
      children.push(
        new Paragraph({
          text: `• Cessão Cota Consórcio: R$ ${parseFloat(pag.cessaoCotaConsorcio).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          spacing: { after: 80 },
        })
      );
    }

    if (pag.outrasFormas) {
      children.push(
        new Paragraph({
          text: `• Outras Formas: R$ ${parseFloat(pag.outrasFormas).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          spacing: { after: 80 },
        })
      );
    }

    // Parcelas
    if (pag.parcelas && pag.parcelas.length > 0) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: "Parcelamento:", bold: true })],
          spacing: { before: 150, after: 100 },
        })
      );

      pag.parcelas.forEach((parcela: any, idx: number) => {
        children.push(
          new Paragraph({
            text: `• Parcela ${idx + 1}: R$ ${parseFloat(parcela.valor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} - Vencimento: ${parcela.vencimento || '-'}`,
            spacing: { after: 80 },
          })
        );
      });
    }
  }

  // Cláusulas e Condições do Negócio
  children.push(
    new Paragraph({
      text: "6. CLÁUSULAS E CONDIÇÕES DO NEGÓCIO",
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 200, after: 200 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "Ocupação Atual: ", bold: true }),
        new TextRun(data.detalhesNegocio?.ocupacaoAtual || '-'),
      ],
      spacing: { after: 100 },
    })
  );

  if (data.detalhesNegocio?.contratoLocacao) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Contrato de Locação: ", bold: true }),
          new TextRun(data.detalhesNegocio.contratoLocacao),
        ],
        spacing: { after: 100 },
      })
    );
  }

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "Entrega da Posse: ", bold: true }),
        new TextRun(data.detalhesNegocio?.entregaPosse || '-'),
      ],
      spacing: { after: 100 },
    })
  );

  if (data.detalhesNegocio?.inclusoNoPreco) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Incluso no Preço: ", bold: true }),
          new TextRun(data.detalhesNegocio.inclusoNoPreco),
        ],
        spacing: { after: 100 },
      })
    );
  }

  if (data.detalhesNegocio?.quantidadeVagas) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Vagas de Garagem: ", bold: true }),
          new TextRun(`${data.detalhesNegocio.quantidadeVagas} (${data.detalhesNegocio.tipoVaga || '-'})`),
        ],
        spacing: { after: 100 },
      })
    );
  }

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "Multa Penal Moratória: ", bold: true }),
        new TextRun(`${data.detalhesNegocio?.multaPenalMoratoria || 2}%`),
      ],
      spacing: { after: 100 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: "Foro: ", bold: true }),
        new TextRun(data.detalhesNegocio?.tipoForo || '-'),
      ],
      spacing: { after: 200 },
    })
  );

  // Status da Propriedade
  if (data.imovelPagamento?.statusPropriedade) {
    children.push(
      new Paragraph({
        text: "7. STATUS DA PROPRIEDADE",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 200 },
      })
    );

    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Situação: ", bold: true }),
          new TextRun(data.imovelPagamento.statusPropriedade.statusPropriedade || '-'),
        ],
        spacing: { after: 100 },
      })
    );

    if (data.imovelPagamento.statusPropriedade.saldoDevedor) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Saldo Devedor: ", bold: true }),
            new TextRun(`R$ ${parseFloat(data.imovelPagamento.statusPropriedade.saldoDevedor).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`),
          ],
          spacing: { after: 100 },
        })
      );
    }
  }

  // Débitos
  if (data.imovelPagamento?.debitos) {
    children.push(
      new Paragraph({
        text: "8. DÉBITOS",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 200 },
      })
    );

    const debitosImovel = data.imovelPagamento.debitos.debitosImovel?.filter((d: any) => d.selecionado) || [];
    if (debitosImovel.length > 0) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: "Débitos do Imóvel:", bold: true })],
          spacing: { before: 100, after: 100 },
        })
      );

      debitosImovel.forEach((d: any) => {
        children.push(
          new Paragraph({
            text: `• ${d.tipo}: R$ ${parseFloat(d.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}${d.especificacao ? ' - ' + d.especificacao : ''}`,
            spacing: { after: 80 },
          })
        );
      });
    }

    const debitosConsumo = data.imovelPagamento.debitos.debitosConsumo?.filter((d: any) => d.selecionado) || [];
    if (debitosConsumo.length > 0) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: "Débitos de Consumo:", bold: true })],
          spacing: { before: 100, after: 100 },
        })
      );

      debitosConsumo.forEach((d: any) => {
        children.push(
          new Paragraph({
            text: `• ${d.tipo}: R$ ${parseFloat(d.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
            spacing: { after: 80 },
          })
        );
      });
    }
  }

  // Comissão
  if (data.imovelPagamento?.comissao) {
    children.push(
      new Paragraph({
        text: "9. COMISSÃO",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 200 },
      })
    );

    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Valor Total: ", bold: true }),
          new TextRun(`R$ ${parseFloat(data.imovelPagamento.comissao.valorTotalComissao || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`),
        ],
        spacing: { after: 100 },
      })
    );

    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Percentual: ", bold: true }),
          new TextRun(`${data.imovelPagamento.comissao.comissaoPercentual || 0}%`),
        ],
        spacing: { after: 100 },
      })
    );

    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Quem Paga: ", bold: true }),
          new TextRun(data.imovelPagamento.comissao.quemPagaComissao || '-'),
        ],
        spacing: { after: 100 },
      })
    );

    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Quando Paga: ", bold: true }),
          new TextRun(data.imovelPagamento.comissao.quandoPagaComissao || '-'),
        ],
        spacing: { after: 200 },
      })
    );
  }

  // Observações
  if (data.detalhesNegocio?.observacoes) {
    children.push(
      new Paragraph({
        text: "10. OBSERVAÇÕES GERAIS",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 200 },
      })
    );

    children.push(
      new Paragraph({
        text: data.detalhesNegocio.observacoes,
        spacing: { after: 200 },
      })
    );
  }

  // Criar documento
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: children,
      },
    ],
  });

  // Gerar e baixar
  const blob = await Packer.toBlob(doc);
  saveAs(blob, `contrato_${sessionId}.docx`);
};
