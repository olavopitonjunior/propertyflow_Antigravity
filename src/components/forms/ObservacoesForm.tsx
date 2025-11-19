import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRequiredFields } from "@/hooks/useRequiredFields";
import { getFieldBorderClass } from "@/lib/validation";

interface ObservacoesFormProps {
  value: string;
  onChange: (value: string) => void;
}

export const ObservacoesForm = ({ value, onChange }: ObservacoesFormProps) => {
  const { requiredFields } = useRequiredFields();
  const isRequired = requiredFields?.['observacoes']?.['observacoesGerais'] || false;

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="observacoesGerais">Observações Gerais</Label>
        <Textarea
          id="observacoesGerais"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Digite aqui observações adicionais sobre o negócio..."
          className={`mt-2 min-h-[150px] ${getFieldBorderClass(isRequired, value)}`}
        />
        <p className="text-sm text-muted-foreground mt-2">
          Use este campo para adicionar informações complementares sobre o negócio
        </p>
      </div>
    </div>
  );
};
