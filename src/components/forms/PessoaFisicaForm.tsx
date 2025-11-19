import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MaskedInput } from "../MaskedInput";
import { CEPInput } from "../CEPInput";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useRequiredFields } from "@/hooks/useRequiredFields";
import { cn } from "@/lib/utils";

interface PessoaFisicaFormProps {
  dados: any;
  onChange: (dados: any) => void;
}

export const PessoaFisicaForm = ({ dados, onChange }: PessoaFisicaFormProps) => {
  const { requiredFields } = useRequiredFields();
  
  const isRequired = (field: string) => {
    return requiredFields?.partes?.[field] || false;
  };

  const update = (field: string, value: any) => {
    onChange({ ...dados, [field]: value });
  };

  const updateConjuge = (field: string, value: any) => {
    onChange({
      ...dados,
      conjuge: { ...(dados.conjuge || {}), [field]: value }
    });
  };

  const updateProcurador = (field: string, value: any) => {
    onChange({
      ...dados,
      procurador: { ...(dados.procurador || {}), [field]: value }
    });
  };

  const estadoCivilComConjuge = dados.estadoCivil === 'casado' || dados.estadoCivil === 'uniao-estavel';

  return (
    <div className="space-y-6">
      {/* Dados Pessoais */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Dados Pessoais</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Label htmlFor="nome">
              Nome Completo {isRequired('nome') && <span className="text-destructive">*</span>}
            </Label>
            <Input
              id="nome"
              value={dados.nome || ''}
              onChange={(e) => update('nome', e.target.value)}
              placeholder="Nome completo"
              className={cn(isRequired('nome') && !dados.nome && 'border-destructive border-2')}
            />
          </div>

          <div>
            <Label htmlFor="cpf">
              CPF {isRequired('cpf') && <span className="text-destructive">*</span>}
            </Label>
            <MaskedInput
              mask="cpf"
              id="cpf"
              value={dados.cpf || ''}
              onChange={(e) => update('cpf', e.target.value)}
              placeholder="000.000.000-00"
              className={cn(isRequired('cpf') && !dados.cpf && 'border-destructive border-2')}
            />
          </div>

          <div>
            <Label htmlFor="rg">RG</Label>
            <MaskedInput
              mask="rg"
              id="rg"
              value={dados.rg || ''}
              onChange={(e) => update('rg', e.target.value)}
              placeholder="00.000.000-0"
            />
          </div>

          <div>
            <Label htmlFor="nacionalidade">Nacionalidade</Label>
            <Input
              id="nacionalidade"
              value={dados.nacionalidade || 'Brasileira'}
              onChange={(e) => update('nacionalidade', e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="estadoCivil">Estado Civil</Label>
            <Select value={dados.estadoCivil || ''} onValueChange={(value) => update('estadoCivil', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="solteiro">Solteiro(a)</SelectItem>
                <SelectItem value="casado">Casado(a)</SelectItem>
                <SelectItem value="divorciado">Divorciado(a)</SelectItem>
                <SelectItem value="viuvo">Viúvo(a)</SelectItem>
                <SelectItem value="uniao-estavel">União Estável</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="profissao">Profissão</Label>
            <Input
              id="profissao"
              value={dados.profissao || ''}
              onChange={(e) => update('profissao', e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="email">
              E-mail {isRequired('email') && <span className="text-destructive">*</span>}
            </Label>
            <Input
              id="email"
              type="email"
              value={dados.email || ''}
              onChange={(e) => update('email', e.target.value)}
              placeholder="email@exemplo.com"
              className={cn(isRequired('email') && !dados.email && 'border-destructive border-2')}
            />
          </div>

          <div>
            <Label htmlFor="telefone">Telefone</Label>
            <MaskedInput
              mask="telefone"
              id="telefone"
              value={dados.telefone || ''}
              onChange={(e) => update('telefone', e.target.value)}
              placeholder="(11) 99999-9999"
            />
          </div>

          <div>
            <Label htmlFor="dataNascimento">Data de Nascimento</Label>
            <Input
              id="dataNascimento"
              type="date"
              value={dados.dataNascimento || ''}
              onChange={(e) => update('dataNascimento', e.target.value)}
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Endereço */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Endereço</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="cep">CEP</Label>
            <CEPInput
              value={dados.cep || ''}
              onChange={(value) => update('cep', value)}
            />
          </div>

          <div>
            <Label htmlFor="numero">Número</Label>
            <Input
              id="numero"
              value={dados.numero || ''}
              onChange={(e) => update('numero', e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <Label htmlFor="logradouro">Logradouro</Label>
            <Input
              id="logradouro"
              value={dados.logradouro || ''}
              onChange={(e) => update('logradouro', e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="complemento">Complemento</Label>
            <Input
              id="complemento"
              value={dados.complemento || ''}
              onChange={(e) => update('complemento', e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="cidade">Cidade</Label>
            <Input
              id="cidade"
              value={dados.cidade || ''}
              onChange={(e) => update('cidade', e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="uf">UF</Label>
            <Input
              id="uf"
              maxLength={2}
              value={dados.uf || ''}
              onChange={(e) => update('uf', e.target.value.toUpperCase())}
            />
          </div>
        </div>
      </div>

      {/* Cônjuge */}
      {estadoCivilComConjuge && (
        <>
          <Separator />
          <Card>
            <CardHeader>
              <CardTitle>Dados do Cônjuge/Companheiro(a)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label>Nome Completo</Label>
                  <Input
                    value={dados.conjuge?.nomeCompleto || ''}
                    onChange={(e) => updateConjuge('nomeCompleto', e.target.value)}
                  />
                </div>
                <div>
                  <Label>CPF</Label>
                  <MaskedInput
                    mask="cpf"
                    value={dados.conjuge?.cpf || ''}
                    onChange={(e) => updateConjuge('cpf', e.target.value)}
                  />
                </div>
                <div>
                  <Label>RG</Label>
                  <MaskedInput
                    mask="rg"
                    value={dados.conjuge?.rg || ''}
                    onChange={(e) => updateConjuge('rg', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Nacionalidade</Label>
                  <Input
                    value={dados.conjuge?.nacionalidade || 'Brasileira'}
                    onChange={(e) => updateConjuge('nacionalidade', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Profissão</Label>
                  <Input
                    value={dados.conjuge?.profissao || ''}
                    onChange={(e) => updateConjuge('profissao', e.target.value)}
                  />
                </div>
                <div>
                  <Label>E-mail</Label>
                  <Input
                    type="email"
                    value={dados.conjuge?.email || ''}
                    onChange={(e) => updateConjuge('email', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Telefone</Label>
                  <MaskedInput
                    mask="telefone"
                    value={dados.conjuge?.telefone || ''}
                    onChange={(e) => updateConjuge('telefone', e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Procurador */}
      <Separator />
      <div className="flex items-center space-x-2">
        <Switch
          id="temProcurador"
          checked={dados.temProcurador || false}
          onCheckedChange={(checked) => update('temProcurador', checked)}
        />
        <Label htmlFor="temProcurador">Possui Procurador</Label>
      </div>

      {dados.temProcurador && (
        <Card>
          <CardHeader>
            <CardTitle>Dados do Procurador</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label>Nome</Label>
                <Input
                  value={dados.procurador?.nome || ''}
                  onChange={(e) => updateProcurador('nome', e.target.value)}
                />
              </div>
              <div>
                <Label>CPF</Label>
                <MaskedInput
                  mask="cpf"
                  value={dados.procurador?.cpf || ''}
                  onChange={(e) => updateProcurador('cpf', e.target.value)}
                />
              </div>
              <div>
                <Label>RG</Label>
                <MaskedInput
                  mask="rg"
                  value={dados.procurador?.rg || ''}
                  onChange={(e) => updateProcurador('rg', e.target.value)}
                />
              </div>
              <div>
                <Label>Nacionalidade</Label>
                <Input
                  value={dados.procurador?.nacionalidade || 'Brasileira'}
                  onChange={(e) => updateProcurador('nacionalidade', e.target.value)}
                />
              </div>
              <div>
                <Label>Profissão</Label>
                <Input
                  value={dados.procurador?.profissao || ''}
                  onChange={(e) => updateProcurador('profissao', e.target.value)}
                />
              </div>
              <div>
                <Label>E-mail</Label>
                <Input
                  type="email"
                  value={dados.procurador?.email || ''}
                  onChange={(e) => updateProcurador('email', e.target.value)}
                />
              </div>
              <div>
                <Label>Telefone</Label>
                <MaskedInput
                  mask="telefone"
                  value={dados.procurador?.telefone || ''}
                  onChange={(e) => updateProcurador('telefone', e.target.value)}
                />
              </div>
            </div>

            <Separator className="my-4" />
            <h4 className="font-medium mb-3">Endereço do Procurador</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>CEP</Label>
                <CEPInput
                  value={dados.procurador?.cep || ''}
                  onChange={(value) => updateProcurador('cep', value)}
                />
              </div>
              <div>
                <Label>Número</Label>
                <Input
                  value={dados.procurador?.numero || ''}
                  onChange={(e) => updateProcurador('numero', e.target.value)}
                />
              </div>
              <div className="md:col-span-2">
                <Label>Logradouro</Label>
                <Input
                  value={dados.procurador?.logradouro || ''}
                  onChange={(e) => updateProcurador('logradouro', e.target.value)}
                />
              </div>
              <div>
                <Label>Complemento</Label>
                <Input
                  value={dados.procurador?.complemento || ''}
                  onChange={(e) => updateProcurador('complemento', e.target.value)}
                />
              </div>
              <div>
                <Label>Cidade</Label>
                <Input
                  value={dados.procurador?.cidade || ''}
                  onChange={(e) => updateProcurador('cidade', e.target.value)}
                />
              </div>
              <div>
                <Label>UF</Label>
                <Input
                  maxLength={2}
                  value={dados.procurador?.uf || ''}
                  onChange={(e) => updateProcurador('uf', e.target.value.toUpperCase())}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
