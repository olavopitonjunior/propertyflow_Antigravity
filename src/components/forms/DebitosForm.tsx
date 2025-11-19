import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { CurrencyInput } from "@/components/CurrencyInput";

interface DebitoItem {
  tipo: string;
  selecionado: boolean;
  valor: string;
  especificacao: string;
}

interface DebitosData {
  debitosImovel: DebitoItem[];
  debitosConsumo: DebitoItem[];
  outrosDebitos: string;
}

interface DebitosFormProps {
  data: DebitosData;
  onChange: (data: DebitosData) => void;
}

export const DebitosForm = ({ data, onChange }: DebitosFormProps) => {
  // Garantir que os arrays existam, mesmo que vazios
  const safeData: DebitosData = {
    debitosImovel: data?.debitosImovel || [],
    debitosConsumo: data?.debitosConsumo || [],
    outrosDebitos: data?.outrosDebitos || "",
  };

  const updateDebito = (categoria: 'debitosImovel' | 'debitosConsumo', index: number, updates: Partial<DebitoItem>) => {
    const newData = { ...safeData };
    newData[categoria][index] = { ...newData[categoria][index], ...updates };
    onChange(newData);
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Débitos</h3>
      
      <div className="space-y-6">
        <div>
          <h4 className="font-medium mb-3">Débitos sobre o Imóvel</h4>
          <div className="space-y-3">
            {safeData.debitosImovel.map((debito, index) => (
              <div key={debito.tipo} className="flex items-start gap-3">
                <Checkbox
                  id={`imovel-${debito.tipo}`}
                  checked={debito.selecionado}
                  onCheckedChange={(checked) =>
                    updateDebito('debitosImovel', index, { selecionado: checked as boolean })
                  }
                />
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2">
                  <Label htmlFor={`imovel-${debito.tipo}`} className="flex items-center cursor-pointer">
                    {debito.tipo}
                  </Label>
                  {debito.selecionado && (
                    <>
                      {debito.tipo === "Outros" && (
                        <Input
                          placeholder="Especificar"
                          value={debito.especificacao || ""}
                          onChange={(e) =>
                            updateDebito('debitosImovel', index, { especificacao: e.target.value })
                          }
                        />
                      )}
                      <CurrencyInput
                        value={debito.valor}
                        onChange={(value) =>
                          updateDebito('debitosImovel', index, { valor: value })
                        }
                      />
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-medium mb-3">Débitos de Consumo</h4>
          <div className="space-y-3">
            {safeData.debitosConsumo.map((debito, index) => (
              <div key={debito.tipo} className="flex items-start gap-3">
                <Checkbox
                  id={`consumo-${debito.tipo}`}
                  checked={debito.selecionado}
                  onCheckedChange={(checked) =>
                    updateDebito('debitosConsumo', index, { selecionado: checked as boolean })
                  }
                />
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2">
                  <Label htmlFor={`consumo-${debito.tipo}`} className="flex items-center cursor-pointer">
                    {debito.tipo}
                  </Label>
                  {debito.selecionado && (
                    <>
                      {debito.tipo === "Outros" && (
                        <Input
                          placeholder="Especificar"
                          value={debito.especificacao || ""}
                          onChange={(e) =>
                            updateDebito('debitosConsumo', index, { especificacao: e.target.value })
                          }
                        />
                      )}
                      <CurrencyInput
                        value={debito.valor}
                        onChange={(value) =>
                          updateDebito('debitosConsumo', index, { valor: value })
                        }
                      />
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="outrosDebitos">Especificação de outros débitos</Label>
          <Input
            id="outrosDebitos"
            value={safeData.outrosDebitos}
            onChange={(e) => onChange({ ...safeData, outrosDebitos: e.target.value })}
          />
        </div>
      </div>
    </Card>
  );
};
