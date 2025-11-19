import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useRequiredFields } from "@/hooks/useRequiredFields";
import { getFieldBorderClass } from "@/lib/validation";

interface EntregaPosseFormProps {
  entregaPosse: string;
  outroMomentoEntrega: string;
  onChange: (field: string, value: string) => void;
}

export const EntregaPosseForm = ({ entregaPosse, outroMomentoEntrega, onChange }: EntregaPosseFormProps) => {
  const { requiredFields } = useRequiredFields();
  
  const isRequired = (field: string) => {
    return requiredFields?.['entregaPosse']?.[field] || false;
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="entregaPosse">Momento da Entrega da Posse</Label>
        <Select value={entregaPosse} onValueChange={(value) => onChange('entregaPosse', value)}>
          <SelectTrigger className="mt-2">
            <SelectValue placeholder="Selecione quando será entregue" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="assinatura">Na assinatura do contrato</SelectItem>
            <SelectItem value="escritura">Na escritura definitiva</SelectItem>
            <SelectItem value="quitacao">Na quitação total</SelectItem>
            <SelectItem value="outro">Outro momento</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {entregaPosse === 'outro' && (
        <div>
          <Label htmlFor="outroMomentoEntrega">Especifique o Momento</Label>
          <Input
            id="outroMomentoEntrega"
            value={outroMomentoEntrega}
            onChange={(e) => onChange('outroMomentoEntrega', e.target.value)}
            placeholder="Ex: Após 90 dias da assinatura"
            className="mt-2"
          />
        </div>
      )}
    </div>
  );
};
