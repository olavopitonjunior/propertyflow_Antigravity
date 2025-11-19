import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRequiredFields } from "@/hooks/useRequiredFields";
import { getFieldBorderClass } from "@/lib/validation";

interface InclusoPrecoFormProps {
  value: string;
  onChange: (value: string) => void;
}

export const InclusoPrecoForm = ({ value, onChange }: InclusoPrecoFormProps) => {
  const { requiredFields } = useRequiredFields();
  const isRequired = requiredFields?.['inclusoPreco']?.['inclusoPreco'] || false;

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="inclusoPreco">
          O que está incluso no preço?
        </Label>
        <Textarea
          id="inclusoPreco"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Ex: Móveis planejados, ar-condicionado, aquecedor solar..."
          className={`mt-2 min-h-[120px] ${getFieldBorderClass(isRequired, value)}`}
        />
        <p className="text-sm text-muted-foreground mt-2">
          Liste todos os itens, benfeitorias e acessórios inclusos na venda
        </p>
      </div>
    </div>
  );
};
