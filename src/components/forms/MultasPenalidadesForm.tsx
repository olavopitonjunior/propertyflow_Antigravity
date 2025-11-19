import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CurrencyInput } from "@/components/CurrencyInput";
import { useRequiredFields } from "@/hooks/useRequiredFields";
import { getFieldBorderClass } from "@/lib/validation";

interface MultasPenalidadesFormProps {
  multaPenalMoratoria: number;
  jurosMensaisAtraso: number;
  prazoAtrasoRescisao: number;
  multaCominatoriaDiaria: number;
  multaPenalCompensatoria: number;
  prazoMultaRescisoria: number;
  baseCalculoMultaRescisoria: string;
  atualizacaoMonetaria: string;
  onChange: (field: string, value: any) => void;
}

export const MultasPenalidadesForm = ({
  multaPenalMoratoria,
  jurosMensaisAtraso,
  prazoAtrasoRescisao,
  multaCominatoriaDiaria,
  multaPenalCompensatoria,
  prazoMultaRescisoria,
  baseCalculoMultaRescisoria,
  atualizacaoMonetaria,
  onChange
}: MultasPenalidadesFormProps) => {
  const { requiredFields } = useRequiredFields();
  
  const isRequired = (field: string) => {
    return requiredFields?.['multasPenalidades']?.[field] || false;
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="multaPenalMoratoria">Multa Penal Moratória (%)</Label>
          <Input
            id="multaPenalMoratoria"
            type="number"
            step="0.01"
            value={multaPenalMoratoria}
            onChange={(e) => onChange('multaPenalMoratoria', parseFloat(e.target.value) || 0)}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">Padrão: 2%</p>
        </div>

        <div>
          <Label htmlFor="jurosMensaisAtraso">Juros Mensais de Atraso (%)</Label>
          <Input
            id="jurosMensaisAtraso"
            type="number"
            step="0.01"
            value={jurosMensaisAtraso}
            onChange={(e) => onChange('jurosMensaisAtraso', parseFloat(e.target.value) || 0)}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">Padrão: 1%</p>
        </div>

        <div>
          <Label htmlFor="prazoAtrasoRescisao">Prazo Atraso p/ Rescisão (dias)</Label>
          <Input
            id="prazoAtrasoRescisao"
            type="number"
            value={prazoAtrasoRescisao}
            onChange={(e) => onChange('prazoAtrasoRescisao', parseInt(e.target.value) || 0)}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">Padrão: 30 dias</p>
        </div>

        <div>
          <Label htmlFor="multaCominatoriaDiaria">Multa Cominatória Diária (R$)</Label>
          <CurrencyInput
            id="multaCominatoriaDiaria"
            value={multaCominatoriaDiaria.toString()}
            onChange={(value) => onChange('multaCominatoriaDiaria', parseFloat(value) || 0)}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">Padrão: R$ 100,00</p>
        </div>

        <div>
          <Label htmlFor="multaPenalCompensatoria">Multa Penal Compensatória (%)</Label>
          <Input
            id="multaPenalCompensatoria"
            type="number"
            step="0.01"
            value={multaPenalCompensatoria}
            onChange={(e) => onChange('multaPenalCompensatoria', parseFloat(e.target.value) || 0)}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">Padrão: 20%</p>
        </div>

        <div>
          <Label htmlFor="prazoMultaRescisoria">Prazo Multa Rescisória (dias)</Label>
          <Input
            id="prazoMultaRescisoria"
            type="number"
            value={prazoMultaRescisoria}
            onChange={(e) => onChange('prazoMultaRescisoria', parseInt(e.target.value) || 0)}
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">Padrão: 10 dias</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="baseCalculoMultaRescisoria">Base de Cálculo da Multa Rescisória</Label>
          <Select value={baseCalculoMultaRescisoria} onValueChange={(value) => onChange('baseCalculoMultaRescisoria', value)}>
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="valor-contrato">Valor total do contrato</SelectItem>
              <SelectItem value="saldo-devedor">Saldo devedor</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="atualizacaoMonetaria">Atualização Monetária</Label>
          <Select value={atualizacaoMonetaria} onValueChange={(value) => onChange('atualizacaoMonetaria', value)}>
            <SelectTrigger className="mt-2">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="IGPM">IGP-M (FGV)</SelectItem>
              <SelectItem value="IPCA">IPCA (IBGE)</SelectItem>
              <SelectItem value="INPC">INPC (IBGE)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};
