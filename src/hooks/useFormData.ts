import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface UseFormDataReturn<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useFormData<T>(
  sessionId: string | undefined,
  dataKey: string,
  defaultValue: T
): UseFormDataReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const loadData = async () => {
    if (!sessionId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // 1. PRIORIDADE: Buscar do banco
      const { data: formulario, error: dbError } = await supabase
        .from('formularios')
        .select('dados_completos')
        .eq('session_id', sessionId)
        .maybeSingle();

      if (dbError) throw dbError;

      const dadosCompletos = formulario?.dados_completos as any;
      
      // 2. Extrair dados da seção específica
      let dadosPagina = null;
      
      if (dataKey === 'imovelPagamento') {
        dadosPagina = {
          imoveis: dadosCompletos?.imoveis || [],
          statusPropriedade: dadosCompletos?.statusPropriedade || {},
          debitos: dadosCompletos?.debitos || {},
          pagamento: dadosCompletos?.pagamento || {},
          comissao: dadosCompletos?.comissao || {},
        };
      } else if (dataKey === 'partes') {
        dadosPagina = {
          vendedores: dadosCompletos?.vendedores || [],
          compradores: dadosCompletos?.compradores || [],
        };
      } else if (dataKey === 'detalhesNegocio') {
        dadosPagina = dadosCompletos?.contrato || {};
      }
      
      if (dadosPagina && Object.keys(dadosPagina).length > 0) {
        // 3. Verificar se há dados reais (não só valores vazios)
        const temDados = Object.values(dadosPagina).some((val: any) => {
          if (Array.isArray(val)) return val.length > 0;
          if (typeof val === 'object') return Object.keys(val).length > 0;
          return !!val;
        });

        if (temDados) {
          // Atualizar state com dados do banco
          setData(dadosPagina as T);
          
          // Sincronizar sessionStorage com banco
          sessionStorage.setItem(dataKey, JSON.stringify(dadosPagina));
          
          console.log(`✅ Dados de ${dataKey} carregados do banco`);
        } else {
          // Fallback: sessionStorage
          const cached = sessionStorage.getItem(dataKey);
          if (cached) {
            const cachedData = JSON.parse(cached);
            setData(cachedData);
            console.log(`⚠️ Usando dados de ${dataKey} do sessionStorage (fallback)`);
          } else {
            setData(defaultValue);
            console.log(`ℹ️ Usando valores padrão para ${dataKey}`);
          }
        }
      } else {
        // Fallback: sessionStorage
        const cached = sessionStorage.getItem(dataKey);
        if (cached) {
          const cachedData = JSON.parse(cached);
          setData(cachedData);
          console.log(`⚠️ Usando dados de ${dataKey} do sessionStorage (fallback)`);
        } else {
          setData(defaultValue);
          console.log(`ℹ️ Usando valores padrão para ${dataKey}`);
        }
      }
      
      setError(null);
    } catch (err) {
      console.error(`Erro ao carregar ${dataKey}:`, err);
      setError(err as Error);
      
      // Fallback final para sessionStorage
      const cached = sessionStorage.getItem(dataKey);
      if (cached) {
        setData(JSON.parse(cached));
      } else {
        setData(defaultValue);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [sessionId, dataKey]);

  return { data, loading, error, refetch: loadData };
}
