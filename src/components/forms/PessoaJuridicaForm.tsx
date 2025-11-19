import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MaskedInput } from "../MaskedInput";
import { CEPInput } from "../CEPInput";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRequiredFields } from "@/hooks/useRequiredFields";
import { cn } from "@/lib/utils";

interface PessoaJuridicaFormProps {
  dados: any;
  onChange: (dados: any) => void;
}

export const PessoaJuridicaForm = ({ dados, onChange }: PessoaJuridicaFormProps) => {
  const { requiredFields } = useRequiredFields();
  
  const isRequired = (field: string) => {
    return requiredFields?.partes?.[field] || false;
  };

  const update = (field: string, value: any) => {
    onChange({ ...dados, [field]: value });
  };

  const updateRepresentante = (field: string, value: any) => {
    onChange({
      ...dados,
      representante: { ...(dados.representante || {}), [field]: value }
    });
  };

  return (
    <div className="space-y-6">
      {/* Dados da Empresa */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Dados da Empresa</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <Label htmlFor="razaoSocial">
              Razão Social {isRequired('nome') && <span className="text-destructive">*</span>}
            </Label>
            <Input
              id="razaoSocial"
              value={dados.razaoSocial || ''}
              onChange={(e) => update('razaoSocial', e.target.value)}
              placeholder="Razão social da empresa"
              className={cn(isRequired('nome') && !dados.razaoSocial && 'border-destructive border-2')}
            />
          </div>

          <div>
            <Label htmlFor="cnpj">
              CNPJ {isRequired('cpf') && <span className="text-destructive">*</span>}
            </Label>
            <MaskedInput
              mask="cnpj"
              id="cnpj"
              value={dados.cnpj || ''}
              onChange={(e) => update('cnpj', e.target.value)}
              placeholder="00.000.000/0001-00"
              className={cn(isRequired('cpf') && !dados.cnpj && 'border-destructive border-2')}
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Endereço da Empresa */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Endereço da Empresa</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="cepEmpresa">CEP</Label>
            <CEPInput
              value={dados.cepEmpresa || ''}
              onChange={(value) => update('cepEmpresa', value)}
            />
          </div>

          <div>
            <Label htmlFor="numeroEmpresa">Número</Label>
            <Input
              id="numeroEmpresa"
              value={dados.numeroEmpresa || ''}
              onChange={(e) => update('numeroEmpresa', e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <Label htmlFor="logradouroEmpresa">Logradouro</Label>
            <Input
              id="logradouroEmpresa"
              value={dados.logradouroEmpresa || ''}
              onChange={(e) => update('logradouroEmpresa', e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="complementoEmpresa">Complemento</Label>
            <Input
              id="complementoEmpresa"
              value={dados.complementoEmpresa || ''}
              onChange={(e) => update('complementoEmpresa', e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="cidadeEmpresa">Cidade</Label>
            <Input
              id="cidadeEmpresa"
              value={dados.cidadeEmpresa || ''}
              onChange={(e) => update('cidadeEmpresa', e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="ufEmpresa">UF</Label>
            <Input
              id="ufEmpresa"
              maxLength={2}
              value={dados.ufEmpresa || ''}
              onChange={(e) => update('ufEmpresa', e.target.value.toUpperCase())}
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Representante Legal */}
      <Card>
        <CardHeader>
          <CardTitle>Representante Legal *</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Label>Nome Completo *</Label>
              <Input
                value={dados.representante?.nome || ''}
                onChange={(e) => updateRepresentante('nome', e.target.value)}
                placeholder="Nome do representante legal"
              />
            </div>

            <div>
              <Label>CPF *</Label>
              <MaskedInput
                mask="cpf"
                value={dados.representante?.cpf || ''}
                onChange={(e) => updateRepresentante('cpf', e.target.value)}
                placeholder="000.000.000-00"
              />
            </div>

            <div>
              <Label>RG</Label>
              <MaskedInput
                mask="rg"
                value={dados.representante?.rg || ''}
                onChange={(e) => updateRepresentante('rg', e.target.value)}
                placeholder="00.000.000-0"
              />
            </div>

            <div>
              <Label>Nacionalidade</Label>
              <Input
                value={dados.representante?.nacionalidade || 'Brasileira'}
                onChange={(e) => updateRepresentante('nacionalidade', e.target.value)}
              />
            </div>

            <div>
              <Label>Estado Civil</Label>
              <Select 
                value={dados.representante?.estadoCivil || ''} 
                onValueChange={(value) => updateRepresentante('estadoCivil', value)}
              >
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
              <Label>Profissão</Label>
              <Input
                value={dados.representante?.profissao || ''}
                onChange={(e) => updateRepresentante('profissao', e.target.value)}
              />
            </div>

            <div>
              <Label>
                E-mail {isRequired('email') && <span className="text-destructive">*</span>}
              </Label>
              <Input
                type="email"
                value={dados.representante?.email || ''}
                onChange={(e) => updateRepresentante('email', e.target.value)}
                placeholder="email@exemplo.com"
                className={cn(isRequired('email') && !dados.representante?.email && 'border-destructive border-2')}
              />
            </div>

            <div>
              <Label>Telefone</Label>
              <MaskedInput
                mask="telefone"
                value={dados.representante?.telefone || ''}
                onChange={(e) => updateRepresentante('telefone', e.target.value)}
                placeholder="(11) 99999-9999"
              />
            </div>

            <div>
              <Label>Data de Nascimento</Label>
              <Input
                type="date"
                value={dados.representante?.dataNascimento || ''}
                onChange={(e) => updateRepresentante('dataNascimento', e.target.value)}
              />
            </div>
          </div>

          <Separator className="my-4" />
          <h4 className="font-medium mb-3">Endereço do Representante</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>CEP</Label>
              <CEPInput
                value={dados.representante?.cep || ''}
                onChange={(value) => updateRepresentante('cep', value)}
              />
            </div>

            <div>
              <Label>Número</Label>
              <Input
                value={dados.representante?.numero || ''}
                onChange={(e) => updateRepresentante('numero', e.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <Label>Logradouro</Label>
              <Input
                value={dados.representante?.logradouro || ''}
                onChange={(e) => updateRepresentante('logradouro', e.target.value)}
              />
            </div>

            <div>
              <Label>Complemento</Label>
              <Input
                value={dados.representante?.complemento || ''}
                onChange={(e) => updateRepresentante('complemento', e.target.value)}
              />
            </div>

            <div>
              <Label>Cidade</Label>
              <Input
                value={dados.representante?.cidade || ''}
                onChange={(e) => updateRepresentante('cidade', e.target.value)}
              />
            </div>

            <div>
              <Label>UF</Label>
              <Input
                maxLength={2}
                value={dados.representante?.uf || ''}
                onChange={(e) => updateRepresentante('uf', e.target.value.toUpperCase())}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
