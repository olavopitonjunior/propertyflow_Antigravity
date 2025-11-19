import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { CurrencyInput } from "@/components/CurrencyInput";

interface StatusPropriedadeData {
  statusPropriedade: string;
  outroStatusDescricao: string;
  saldoDevedor: string;
}

interface StatusPropriedadeFormProps {
  data: StatusPropriedadeData;
  onChange: (data: StatusPropriedadeData) => void;
}

export const StatusPropriedadeForm = ({ data, onChange }: StatusPropriedadeFormProps) => {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Status da Propriedade</h3>
      
      <div className="space-y-4">
        <RadioGroup
          value={data.statusPropriedade}
          onValueChange={(value) => onChange({ ...data, statusPropriedade: value })}
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="financiamento-quitado" id="fin-quit" />
            <Label htmlFor="fin-quit" className="font-normal cursor-pointer">
              Financiamento consta à matrícula, mas já quitado
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="financiado-saldo" id="fin-saldo" />
            <Label htmlFor="fin-saldo" className="font-normal cursor-pointer">
              Imóvel financiado com saldo devedor
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="quitado-registrado" id="quit-reg" />
            <Label htmlFor="quit-reg" className="font-normal cursor-pointer">
              Imóvel quitado e registrado
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="outra-situacao" id="outra" />
            <Label htmlFor="outra" className="font-normal cursor-pointer">
              Outra situação
            </Label>
          </div>
        </RadioGroup>

        {data.statusPropriedade === "financiado-saldo" && (
          <div className="space-y-2 ml-6">
            <Label htmlFor="saldoDevedor">Valor do Saldo Devedor</Label>
            <CurrencyInput
              id="saldoDevedor"
              value={data.saldoDevedor}
              onChange={(value) => onChange({ ...data, saldoDevedor: value })}
            />
          </div>
        )}

        {data.statusPropriedade === "outra-situacao" && (
          <div className="space-y-2 ml-6">
            <Label htmlFor="outroStatus">Descrição da situação</Label>
            <Textarea
              id="outroStatus"
              value={data.outroStatusDescricao}
              onChange={(e) => onChange({ ...data, outroStatusDescricao: e.target.value })}
              rows={3}
            />
          </div>
        )}
      </div>
    </Card>
  );
};
