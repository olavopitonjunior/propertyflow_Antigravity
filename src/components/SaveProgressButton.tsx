import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useState } from "react";

interface SaveProgressButtonProps {
  disabled?: boolean;
}

export const SaveProgressButton = ({ disabled }: SaveProgressButtonProps) => {
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      // Coletar dados do usuário
      const usuarioStr = sessionStorage.getItem('usuario');
      if (!usuarioStr) {
        toast.error("Dados do usuário não encontrados");
        return;
      }
      
      const usuario = JSON.parse(usuarioStr);
      
      // Coletar todos os dados salvos
      const imovelPagamentoData = JSON.parse(sessionStorage.getItem('imovelPagamento') || '{}');
      const partesData = JSON.parse(sessionStorage.getItem('partes') || '{}');
      const detalhesData = JSON.parse(sessionStorage.getItem('detalhesNegocio') || '{}');
      
      const dadosCompletos = {
        usuario,
        imoveis: imovelPagamentoData.imoveis || [],
        statusPropriedade: imovelPagamentoData.statusPropriedade || {},
        debitos: imovelPagamentoData.debitos || {},
        pagamento: imovelPagamentoData.pagamento || {},
        comissao: imovelPagamentoData.comissao || {},
        vendedores: partesData.vendedores || [],
        compradores: partesData.compradores || [],
        detalhes: detalhesData,
      };

      // Chamar edge function
      const { data, error } = await supabase.functions.invoke('save-progress', {
        body: {
          sessionId: usuario.sessionId,
          usuario: {
            nome: usuario.nome,
            email: usuario.email,
            telefone: usuario.telefone,
          },
          dadosCompletos,
        },
      });

      if (error) throw error;

      toast.success("Progresso salvo! Enviamos um email com o link para retomar.", {
        duration: 5000,
      });
    } catch (error: any) {
      console.error("Erro ao salvar progresso:", error);
      toast.error("Erro ao salvar progresso. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Button
      onClick={handleSave}
      variant="outline"
      className="gap-2"
      disabled={disabled || isSaving}
    >
      <Save className="h-4 w-4" />
      {isSaving ? "Salvando..." : "Salvar Progresso"}
    </Button>
  );
};
