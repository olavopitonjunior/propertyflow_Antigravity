import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2 } from "lucide-react";
import { useMemo } from "react";
import { CurrencyInput } from "@/components/CurrencyInput";
import { useRequiredFields } from "@/hooks/useRequiredFields";
import { cn } from "@/lib/utils";
import { getFieldBorderClass } from "@/lib/validation";

interface Parcela {
  valor: string;
  tipo: string;
  dias: string;
}

interface PagamentoData {
  formaPagamento: string;
  valorTotal: string;
  sinalArras: string;
  recursosPropriosEscritura: string;
  fgts: string;
  cessaoCotaConsorcio: string;
  cessaoConsorcioDescricao: string;
  outrasFormas: string;
  outrasFormasDescricao: string;
  alienacaoFiduciaria: string;
  parcelas: Parcela[];
}

interface PagamentoFormProps {
  data: PagamentoData;
  onChange: (data: PagamentoData) => void;
}

export const PagamentoForm = ({ data, onChange }: PagamentoFormProps) => {
  const { requiredFields } = useRequiredFields();
  
  // Garantir que parcelas existe, mesmo que vazio
  const safeData: PagamentoData = {
    ...data,
    parcelas: data?.parcelas || [],
  };
  
  const isRequired = (field: string) => {
    return requiredFields?.pagamento?.[field] || false;
  };

  const addParcela = () => {
    onChange({
      ...safeData,
      parcelas: [...safeData.parcelas, { valor: "", tipo: "anterior-escritura", dias: "" }],
    });
  };

  const removeParcela = (index: number) => {
    const newParcelas = safeData.parcelas.filter((_, i) => i !== index);
    onChange({ ...safeData, parcelas: newParcelas });
  };

  const updateParcela = (index: number, updates: Partial<Parcela>) => {
    const newParcelas = [...safeData.parcelas];
    newParcelas[index] = { ...newParcelas[index], ...updates };
    onChange({ ...safeData, parcelas: newParcelas });
  };

  const totalComposicao = useMemo(() => {
    const valores = [
      parseFloat(safeData.sinalArras) || 0,
      parseFloat(safeData.recursosPropriosEscritura) || 0,
      parseFloat(safeData.fgts) || 0,
      parseFloat(safeData.cessaoCotaConsorcio) || 0,
      parseFloat(safeData.outrasFormas) || 0,
      parseFloat(safeData.alienacaoFiduciaria) || 0,
      ...safeData.parcelas.map(p => parseFloat(p.valor) || 0),
    ];
    return valores.reduce((acc, val) => acc + val, 0);
  }, [safeData]);

  const valorTotal = parseFloat(safeData.valorTotal) || 0;
  const diferenca = valorTotal - totalComposicao;
  const valoresConferem = Math.abs(diferenca) < 0.01;

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Forma de Pagamento</h3>
      
      <div className="space-y-6">
        <RadioGroup
          value={safeData.formaPagamento}
          onValueChange={(value) => onChange({ ...safeData, formaPagamento: value })}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="com-financiamento" id="com-fin" />
            <Label htmlFor="com-fin" className="font-normal cursor-pointer">
              Pagamento Com Financiamento
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="sem-financiamento" id="sem-fin" />
            <Label htmlFor="sem-fin" className="font-normal cursor-pointer">
              Pagamento Sem Financiamento
            </Label>
          </div>
        </RadioGroup>

          <div>
            <Label htmlFor="valorTotal">
              Valor Total da Transação {isRequired('valorTotal') && <span className="text-destructive">*</span>}
            </Label>
            <CurrencyInput
              id="valorTotal"
              value={safeData.valorTotal}
              onChange={(value) => onChange({ ...safeData, valorTotal: value })}
              className={getFieldBorderClass(isRequired('valorTotal'), safeData.valorTotal)}
            />
          </div>

        <div className="border-t pt-4">
          <h4 className="font-medium mb-3">Composição do Pagamento</h4>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sinalArras">Sinal/Arras</Label>
                <CurrencyInput
                  id="sinalArras"
                  value={safeData.sinalArras}
                  onChange={(value) => onChange({ ...safeData, sinalArras: value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="recursosPropriosEscritura">Recursos Próprios (na escritura/Alienação)</Label>
                <CurrencyInput
                  id="recursosPropriosEscritura"
                  value={safeData.recursosPropriosEscritura}
                  onChange={(value) => onChange({ ...safeData, recursosPropriosEscritura: value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fgts">FGTS</Label>
                <CurrencyInput
                  id="fgts"
                  value={safeData.fgts}
                  onChange={(value) => onChange({ ...safeData, fgts: value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="cessaoCotaConsorcio">Cessão de Cota de Consórcio</Label>
                <CurrencyInput
                  id="cessaoCotaConsorcio"
                  value={safeData.cessaoCotaConsorcio}
                  onChange={(value) => onChange({ ...safeData, cessaoCotaConsorcio: value })}
                />
              </div>

              {parseFloat(safeData.cessaoCotaConsorcio) > 0 && (
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="cessaoConsorcioDescricao">Detalhamento da Cessão</Label>
                  <Input
                    id="cessaoConsorcioDescricao"
                    value={safeData.cessaoConsorcioDescricao}
                    onChange={(e) => onChange({ ...safeData, cessaoConsorcioDescricao: e.target.value })}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="outrasFormas">Outras Formas</Label>
                <CurrencyInput
                  id="outrasFormas"
                  value={safeData.outrasFormas}
                  onChange={(value) => onChange({ ...safeData, outrasFormas: value })}
                />
              </div>

              {parseFloat(safeData.outrasFormas) > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="outrasFormasDescricao">Detalhamento</Label>
                  <Input
                    id="outrasFormasDescricao"
                    value={safeData.outrasFormasDescricao}
                    onChange={(e) => onChange({ ...safeData, outrasFormasDescricao: e.target.value })}
                  />
                </div>
              )}

              {safeData.formaPagamento === "com-financiamento" && (
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="alienacaoFiduciaria">Valor a ser Financiado</Label>
                  <CurrencyInput
                    id="alienacaoFiduciaria"
                    value={safeData.alienacaoFiduciaria}
                    onChange={(value) => onChange({ ...safeData, alienacaoFiduciaria: value })}
                  />
                </div>
              )}
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">Parcelas</h4>
                <Button onClick={addParcela} size="sm" className="gap-2">
                  <Plus className="h-4 w-4" />
                  Incluir Parcela
                </Button>
              </div>

              <div className="space-y-3">
                {safeData.parcelas.map((parcela, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="space-y-2">
                          <Label>Valor da Parcela</Label>
                          <CurrencyInput
                            value={parcela.valor}
                            onChange={(value) => updateParcela(index, { valor: value })}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Classificação</Label>
                          <Select
                            value={parcela.tipo}
                            onValueChange={(value) => updateParcela(index, { tipo: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="anterior-escritura">Anterior à escritura/Alienação</SelectItem>
                              <SelectItem value="concomitante-escritura">Concomitante à escritura/Alienação</SelectItem>
                              <SelectItem value="dias-apos-escritura">Dias após a escritura/Alienação</SelectItem>
                              <SelectItem value="dias-ultima-parcela">Dias da última parcela</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {(parcela.tipo === "dias-apos-escritura" || parcela.tipo === "dias-ultima-parcela") && (
                          <div className="space-y-2">
                            <Label>Número de dias</Label>
                            <Input
                              type="number"
                              placeholder="Dias"
                              value={parcela.dias}
                              onChange={(e) => updateParcela(index, { dias: e.target.value })}
                            />
                          </div>
                        )}
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeParcela(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div className={`p-4 rounded-lg border-2 ${valoresConferem ? 'bg-success/10 border-success' : 'bg-destructive/10 border-destructive'}`}>
              <div className="flex justify-between items-center">
                <span className="font-medium">Total da Composição:</span>
                <span className="text-lg font-bold">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalComposicao)}
                </span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="font-medium">Valor Total:</span>
                <span className="text-lg font-bold">
                  {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valorTotal)}
                </span>
              </div>
              <div className="flex justify-between items-center mt-2 pt-2 border-t">
                <span className="font-medium">Status:</span>
                <span className={`font-bold ${valoresConferem ? 'text-success' : 'text-destructive'}`}>
                  {valoresConferem ? '✓ Valores conferem' : `✗ Diferença: ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Math.abs(diferenca))}`}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
