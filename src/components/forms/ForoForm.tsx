import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRequiredFields } from "@/hooks/useRequiredFields";
import { getFieldBorderClass } from "@/lib/validation";

interface ForoFormProps {
  tipoForo: string;
  onChange: (value: string) => void;
}

export const ForoForm = ({ tipoForo, onChange }: ForoFormProps) => {
  const { requiredFields } = useRequiredFields();
  const isRequired = requiredFields?.['foro']?.['tipoForo'] || false;

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="tipoForo">Foro para Resolução de Conflitos</Label>
        <Select value={tipoForo} onValueChange={onChange}>
          <SelectTrigger className="mt-2">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="justica-publica">Justiça Pública (Comarca do Imóvel)</SelectItem>
            <SelectItem value="arbitragem">Câmara de Arbitragem</SelectItem>
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground mt-2">
          Escolha como eventuais conflitos serão resolvidos
        </p>
      </div>
    </div>
  );
};
