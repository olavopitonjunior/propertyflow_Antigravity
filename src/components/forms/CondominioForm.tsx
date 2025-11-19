import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useRequiredFields } from "@/hooks/useRequiredFields";
import { getFieldBorderClass } from "@/lib/validation";

interface CondominioFormProps {
  situacaoCondominio: string;
  tipoVaga: string;
  quantidadeVagas: number;
  vagaRegistroSeparado: { matricula: string; cartorio: string };
  onChange: (field: string, value: any) => void;
}

export const CondominioForm = ({ 
  situacaoCondominio, 
  tipoVaga, 
  quantidadeVagas, 
  vagaRegistroSeparado, 
  onChange 
}: CondominioFormProps) => {
  const { requiredFields } = useRequiredFields();
  
  const isRequired = (field: string) => {
    return requiredFields?.['condominio']?.[field] || false;
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="situacaoCondominio">Situação do Condomínio</Label>
        <Select value={situacaoCondominio} onValueChange={(value) => onChange('situacaoCondominio', value)}>
          <SelectTrigger className="mt-2">
            <SelectValue placeholder="Selecione a situação" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="nao-aplica">Não se aplica</SelectItem>
            <SelectItem value="com-vagas">Condomínio com vagas de garagem</SelectItem>
            <SelectItem value="sem-vagas">Condomínio sem vagas de garagem</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {situacaoCondominio === 'com-vagas' && (
        <>
          <div>
            <Label htmlFor="tipoVaga">Tipo de Vaga</Label>
            <Select value={tipoVaga} onValueChange={(value) => onChange('tipoVaga', value)}>
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mesma-matricula">Mesma matrícula do imóvel</SelectItem>
                <SelectItem value="matricula-separada">Matrícula separada</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="quantidadeVagas">Quantidade de Vagas</Label>
            <Input
              id="quantidadeVagas"
              type="number"
              min="0"
              value={quantidadeVagas}
              onChange={(e) => onChange('quantidadeVagas', parseInt(e.target.value) || 0)}
              className="mt-2"
            />
          </div>

          {tipoVaga === 'matricula-separada' && (
            <div className="space-y-3 p-4 border rounded-lg bg-muted/50">
              <h4 className="font-medium">Dados da Matrícula da Vaga</h4>
              <div>
                <Label htmlFor="vagaMatricula">Matrícula</Label>
                <Input
                  id="vagaMatricula"
                  value={vagaRegistroSeparado.matricula}
                  onChange={(e) => onChange('vagaRegistroSeparado', { ...vagaRegistroSeparado, matricula: e.target.value })}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="vagaCartorio">Cartório</Label>
                <Input
                  id="vagaCartorio"
                  value={vagaRegistroSeparado.cartorio}
                  onChange={(e) => onChange('vagaRegistroSeparado', { ...vagaRegistroSeparado, cartorio: e.target.value })}
                  className="mt-2"
                />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
