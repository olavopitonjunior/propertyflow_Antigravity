import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useRequiredFields } from "@/hooks/useRequiredFields";
import { getFieldBorderClass } from "@/lib/validation";

interface OcupacaoFormProps {
  ocupacaoAtual: string;
  contratoLocacao: string;
  onChange: (field: string, value: string) => void;
}

export const OcupacaoForm = ({ ocupacaoAtual, contratoLocacao, onChange }: OcupacaoFormProps) => {
  const { requiredFields } = useRequiredFields();
  
  const isRequired = (field: string) => {
    return requiredFields?.['ocupacao']?.[field] || false;
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="ocupacaoAtual">Ocupação Atual do Imóvel</Label>
        <Select value={ocupacaoAtual} onValueChange={(value) => onChange('ocupacaoAtual', value)}>
          <SelectTrigger className="mt-2">
            <SelectValue placeholder="Selecione a ocupação atual" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="desocupado">Desocupado</SelectItem>
            <SelectItem value="ocupado-vendedor">Ocupado pelo Vendedor</SelectItem>
            <SelectItem value="ocupado-terceiro">Ocupado por Terceiro</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {ocupacaoAtual === 'ocupado-terceiro' && (
        <div>
          <Label htmlFor="contratoLocacao">Informações do Contrato de Locação</Label>
          <Input
            id="contratoLocacao"
            value={contratoLocacao}
            onChange={(e) => onChange('contratoLocacao', e.target.value)}
            placeholder="Ex: Locado até 31/12/2025, aluguel R$ 2.000,00"
            className="mt-2"
          />
        </div>
      )}
    </div>
  );
};
