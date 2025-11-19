import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MultasPenalidadesForm } from "@/components/forms/MultasPenalidadesForm";
import { ForoForm } from "@/components/forms/ForoForm";
import { Separator } from "@/components/ui/separator";

interface ClausulasPadraoCardProps {
  clausulasPadrao: {
    multaPenalMoratoria: number;
    jurosMensaisAtraso: number;
    prazoAtrasoRescisao: number;
    multaCominatoriaDiaria: number;
    multaPenalCompensatoria: number;
    prazoMultaRescisoria: number;
    baseCalculoMultaRescisoria: string;
    atualizacaoMonetaria: string;
    tipoForo: string;
  };
  onChange: (field: string, value: any) => void;
}

export const ClausulasPadraoCard = ({ clausulasPadrao, onChange }: ClausulasPadraoCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Cláusulas Padrão do Contrato</CardTitle>
        <CardDescription>
          Defina os valores padrão para multas, penalidades e foro que serão aplicados em todos os contratos
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="font-semibold mb-4">Multas e Penalidades</h3>
          <MultasPenalidadesForm
            multaPenalMoratoria={clausulasPadrao.multaPenalMoratoria}
            jurosMensaisAtraso={clausulasPadrao.jurosMensaisAtraso}
            prazoAtrasoRescisao={clausulasPadrao.prazoAtrasoRescisao}
            multaCominatoriaDiaria={clausulasPadrao.multaCominatoriaDiaria}
            multaPenalCompensatoria={clausulasPadrao.multaPenalCompensatoria}
            prazoMultaRescisoria={clausulasPadrao.prazoMultaRescisoria}
            baseCalculoMultaRescisoria={clausulasPadrao.baseCalculoMultaRescisoria}
            atualizacaoMonetaria={clausulasPadrao.atualizacaoMonetaria}
            onChange={onChange}
          />
        </div>

        <Separator />

        <div>
          <h3 className="font-semibold mb-4">Foro</h3>
          <ForoForm
            tipoForo={clausulasPadrao.tipoForo}
            onChange={(value) => onChange('tipoForo', value)}
          />
        </div>
      </CardContent>
    </Card>
  );
};
