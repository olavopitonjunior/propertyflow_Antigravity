import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const useAutoSave = () => {
  const [isSaving, setIsSaving] = useState(false);

  const saveProgress = async (): Promise<{ success: boolean; error?: any }> => {
    setIsSaving(true);
    
    try {
      // Buscar sessionId do usuário
      const usuarioData = sessionStorage.getItem('usuario');
      if (!usuarioData) {
        return { success: false, error: 'Dados do usuário não encontrados' };
      }

      const usuario = JSON.parse(usuarioData);
      const sessionId = usuario.sessionId;

      if (!sessionId) {
        return { success: false, error: 'Session ID não encontrado' };
      }

      // Coletar todos os dados do sessionStorage
      const imovelPagamentoData = sessionStorage.getItem('imovelPagamento');
      const partesData = sessionStorage.getItem('partes');
      const detalhesData = sessionStorage.getItem('detalhesNegocio');

      const imovelPagamento = imovelPagamentoData ? JSON.parse(imovelPagamentoData) : {};
      const partes = partesData ? JSON.parse(partesData) : {};
      const detalhes = detalhesData ? JSON.parse(detalhesData) : {};

      console.log("=== SALVANDO PROGRESSO ===");
      console.log("SessionId:", sessionId);
      console.log("Dados do corretor:", usuario.corretor);
      
      // Logs detalhados para debugging
      console.log("=== DADOS CAPTURADOS PARA SALVAMENTO ===");
      console.log("Imóveis:", JSON.stringify(imovelPagamento.imoveis, null, 2));
      console.log("Status Propriedade:", JSON.stringify(imovelPagamento.statusPropriedade, null, 2));
      console.log("Débitos:", JSON.stringify(imovelPagamento.debitos, null, 2));
      console.log("Pagamento:", JSON.stringify(imovelPagamento.pagamento, null, 2));
      console.log("Comissão:", JSON.stringify(imovelPagamento.comissao, null, 2));
      console.log("Vendedores:", JSON.stringify(partes.vendedores, null, 2));
      console.log("Compradores:", JSON.stringify(partes.compradores, null, 2));
      console.log("Detalhes do Negócio:", JSON.stringify(detalhes, null, 2));

      // Estrutura flat compatível com finalize-form
      const dadosCompletos = {
        corretor: usuario.corretor || {},
        imoveis: imovelPagamento.imoveis || [],
        statusPropriedade: imovelPagamento.statusPropriedade || {},
        debitos: imovelPagamento.debitos || {},
        pagamento: imovelPagamento.pagamento || {},
        comissao: imovelPagamento.comissao || {},
        vendedores: partes.vendedores || [],
        compradores: partes.compradores || [],
        contrato: detalhes || {}
      };

      console.log("Estrutura dadosCompletos final:", JSON.stringify(dadosCompletos, null, 2));

      // Chamar edge function save-progress
      const { error } = await supabase.functions.invoke('save-progress', {
        body: {
          sessionId,
          usuario: {
            nome: usuario.corretor?.nome || usuario.nome || '',
            email: usuario.corretor?.email || usuario.email || '',
            telefone: usuario.corretor?.telefone || usuario.telefone || ''
          },
          dadosCompletos,
        },
      });

      if (error) {
        console.error('Erro ao salvar progresso:', error);
        return { success: false, error };
      }

      return { success: true };
    } catch (error: any) {
      console.error('Erro ao salvar progresso:', error);
      return { success: false, error };
    } finally {
      setIsSaving(false);
    }
  };

  return { saveProgress, isSaving };
};
