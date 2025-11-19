import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface RequiredFields {
  imovel?: {
    descricao?: boolean;
    matricula?: boolean;
    cartorio?: boolean;
    cep?: boolean;
    endereco?: boolean;
    numero?: boolean;
    bairro?: boolean;
    cidade?: boolean;
    estado?: boolean;
    complemento?: boolean;
  };
  statusPropriedade?: {
    statusPropriedade?: boolean;
    saldoDevedor?: boolean;
  };
  debitos?: {
    debitosImovel?: boolean;
    debitosConsumo?: boolean;
    outrosDebitos?: boolean;
  };
  pagamento?: {
    formaPagamento?: boolean;
    valorTotal?: boolean;
    sinalArras?: boolean;
    recursosPropriosEscritura?: boolean;
    fgts?: boolean;
    cessaoCotaConsorcio?: boolean;
    outrasFormas?: boolean;
    alienacaoFiduciaria?: boolean;
    parcelas?: boolean;
  };
  comissao?: {
    valorTotalComissao?: boolean;
    quemPagaComissao?: boolean;
    quandoPagaComissao?: boolean;
  };
  partes?: {
    vendedor?: {
      nome?: boolean;
      cpf?: boolean;
      cnpj?: boolean;
      rg?: boolean;
      email?: boolean;
      telefone?: boolean;
      cep?: boolean;
      endereco?: boolean;
      dataNascimento?: boolean;
      estadoCivil?: boolean;
      profissao?: boolean;
      nacionalidade?: boolean;
    };
    comprador?: {
      nome?: boolean;
      cpf?: boolean;
      cnpj?: boolean;
      rg?: boolean;
      email?: boolean;
      telefone?: boolean;
      cep?: boolean;
      endereco?: boolean;
      dataNascimento?: boolean;
      estadoCivil?: boolean;
      profissao?: boolean;
      nacionalidade?: boolean;
    };
  };
  detalhesNegocio?: {
    inclusoNoPreco?: boolean;
    ocupacaoAtual?: boolean;
    entregaPosse?: boolean;
    situacaoCondominio?: boolean;
    tipoVaga?: boolean;
    quantidadeVagas?: boolean;
  };
}

export const useRequiredFields = () => {
  const [requiredFields, setRequiredFields] = useState<RequiredFields>({
    imovel: {},
    statusPropriedade: {},
    debitos: {},
    pagamento: {},
    comissao: {},
    partes: {
      vendedor: {},
      comprador: {},
    },
    detalhesNegocio: {},
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRequiredFields = async () => {
      try {
        const { data, error } = await supabase
          .from("system_config")
          .select("campos_obrigatorios")
          .single();

        if (error) {
          console.error("Erro ao carregar campos obrigatórios:", error);
          setRequiredFields({});
          return;
        }

        if (data?.campos_obrigatorios) {
          setRequiredFields(data.campos_obrigatorios as RequiredFields);
        }
      } catch (error) {
        console.error("Erro ao carregar campos obrigatórios:", error);
        setRequiredFields({});
      } finally {
        setLoading(false);
      }
    };

    loadRequiredFields();
  }, []);

  return { requiredFields, loading };
};
