import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CurrencyInput } from "@/components/CurrencyInput";
import { useRequiredFields } from "@/hooks/useRequiredFields";
import { cn } from "@/lib/utils";
import { getFieldBorderClass } from "@/lib/validation";

interface ComissaoData {
  valorTotalComissao: string;
  comissaoPercentual: string;
  quemPagaComissao: string;
  outroQuemPaga: string;
  quandoPagaComissao: string;
  outroQuandoPaga: string;
}

interface ComissaoFormProps {
  data: ComissaoData;
  onChange: (data: ComissaoData) => void;
  valorTotal: string;
}

export const ComissaoForm = ({ data, onChange, valorTotal }: ComissaoFormProps) => {
  const { requiredFields } = useRequiredFields();
  
  const isRequired = (field: string) => {
    return requiredFields?.comissao?.[field] || false;
  };

  const handlePercentualChange = (value: string) => {
    const percentual = parseFloat(value) || 0;
    if (percentual > 100) return;
    
    const total = parseFloat(valorTotal) || 0;
    const novoValorComissao = ((total * percentual) / 100).toFixed(2);
    
    onChange({
      ...data,
      comissaoPercentual: percentual.toFixed(2),
      valorTotalComissao: novoValorComissao,
    });
  };

  const handleValorChange = (value: string) => {
    const comissao = parseFloat(value) || 0;
    const total = parseFloat(valorTotal) || 0;
    const novoPercentual = total === 0 ? "0.00" : ((comissao / total) * 100).toFixed(2);
    
    onChange({
      ...data,
      valorTotalComissao: value,
      comissaoPercentual: novoPercentual,
    });
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Comissão</h3>
      
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="comissaoPercentual">
              Comissão (%) {isRequired('comissaoPercentual') && <span className="text-destructive">*</span>}
            </Label>
            <Input
              id="comissaoPercentual"
              type="number"
              step="0.01"
              max="100"
              value={data.comissaoPercentual || "0.00"}
              onChange={(e) => handlePercentualChange(e.target.value)}
              placeholder="0.00"
              className={getFieldBorderClass(isRequired('comissaoPercentual'), data.comissaoPercentual)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="valorTotalComissao">Valor Total da Comissão</Label>
            <CurrencyInput
              id="valorTotalComissao"
              value={data.valorTotalComissao}
              onChange={handleValorChange}
            />
          </div>
        </div>

        <div className="space-y-3">
          <Label>Quem paga a comissão?</Label>
          <RadioGroup
            value={data.quemPagaComissao}
            onValueChange={(value) => onChange({ ...data, quemPagaComissao: value })}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="vendedor" id="vendedor" />
              <Label htmlFor="vendedor" className="font-normal cursor-pointer">
                Vendedor
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="comprador" id="comprador" />
              <Label htmlFor="comprador" className="font-normal cursor-pointer">
                Comprador
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="outra-composicao" id="outra-comp" />
              <Label htmlFor="outra-comp" className="font-normal cursor-pointer">
                Outra composição
              </Label>
            </div>
          </RadioGroup>

          {data.quemPagaComissao === "outra-composicao" && (
            <div className="space-y-2 ml-6">
              <Label htmlFor="outroQuemPaga">Especificação</Label>
              <Input
                id="outroQuemPaga"
                value={data.outroQuemPaga}
                onChange={(e) => onChange({ ...data, outroQuemPaga: e.target.value })}
              />
            </div>
          )}
        </div>

        <div className="space-y-3">
          <Label>Quando paga a comissão?</Label>
          <RadioGroup
            value={data.quandoPagaComissao}
            onValueChange={(value) => onChange({ ...data, quandoPagaComissao: value })}
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="sinal" id="sinal" />
              <Label htmlFor="sinal" className="font-normal cursor-pointer">
                Sinal
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="assinatura-contrato" id="assinatura" />
              <Label htmlFor="assinatura" className="font-normal cursor-pointer">
                Assinatura do Contrato de Compra e Venda
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="escrituracao" id="escrituracao" />
              <Label htmlFor="escrituracao" className="font-normal cursor-pointer">
                Escrituração
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="contrato-alienacao" id="contrato-alien" />
              <Label htmlFor="contrato-alien" className="font-normal cursor-pointer">
                Contrato de Alienação Fiduciária
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="credito-financiamento" id="credito" />
              <Label htmlFor="credito" className="font-normal cursor-pointer">
                Após o Crédito do Financiamento
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="outros" id="outros" />
              <Label htmlFor="outros" className="font-normal cursor-pointer">
                Outros
              </Label>
            </div>
          </RadioGroup>

          {data.quandoPagaComissao === "outros" && (
            <div className="space-y-2 ml-6">
              <Label htmlFor="outroQuandoPaga">Especificação</Label>
              <Input
                id="outroQuandoPaga"
                value={data.outroQuandoPaga}
                onChange={(e) => onChange({ ...data, outroQuandoPaga: e.target.value })}
              />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
