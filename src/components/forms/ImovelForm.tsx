import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CEPInput } from "@/components/CEPInput";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { useRequiredFields } from "@/hooks/useRequiredFields";
import { cn } from "@/lib/utils";
import { getFieldBorderClass } from "@/lib/validation";

interface ImovelData {
  cep: string;
  endereco: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
  matricula: string;
  contribuinte: string;
  cartorio: string;
  descricao: string;
}

interface ImovelFormProps {
  data: ImovelData;
  onChange: (data: ImovelData) => void;
  onRemove?: () => void;
  showRemove: boolean;
  index: number;
}

export const ImovelForm = ({ data, onChange, onRemove, showRemove, index }: ImovelFormProps) => {
  const { requiredFields } = useRequiredFields();
  
  const isRequired = (field: string) => {
    return requiredFields?.imovel?.[field] || false;
  };

  return (
    <Card className="p-6 relative">
      {showRemove && (
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 right-4"
          onClick={onRemove}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
      
      <h3 className="text-lg font-semibold mb-4">Imóvel {index + 1}</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor={`cep-${index}`}>CEP *</Label>
          <CEPInput
            value={data.cep}
            onChange={(value) => onChange({ ...data, cep: value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`endereco-${index}`}>Logradouro *</Label>
          <Input
            id={`endereco-${index}`}
            value={data.endereco}
            onChange={(e) => onChange({ ...data, endereco: e.target.value })}
            required
            className={cn(getFieldBorderClass(true, data.endereco))}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`numero-${index}`}>Número</Label>
          <Input
            id={`numero-${index}`}
            value={data.numero}
            onChange={(e) => onChange({ ...data, numero: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`complemento-${index}`}>Complemento</Label>
          <Input
            id={`complemento-${index}`}
            value={data.complemento}
            onChange={(e) => onChange({ ...data, complemento: e.target.value })}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`bairro-${index}`}>Bairro</Label>
          <Input
            id={`bairro-${index}`}
            value={data.bairro}
            onChange={(e) => onChange({ ...data, bairro: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor={`cidade-${index}`}>Cidade *</Label>
            <Input
              id={`cidade-${index}`}
              value={data.cidade || ''}
              onChange={(e) => onChange({ ...data, cidade: e.target.value })}
              className={cn(getFieldBorderClass(true, data.cidade))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`estado-${index}`}>UF *</Label>
            <Input
              id={`estado-${index}`}
              value={data.estado || ''}
              onChange={(e) => onChange({ ...data, estado: e.target.value })}
              maxLength={2}
              className={cn(getFieldBorderClass(true, data.estado))}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`matricula-${index}`}>Número da Matrícula *</Label>
          <Input
            id={`matricula-${index}`}
            value={data.matricula}
            onChange={(e) => onChange({ ...data, matricula: e.target.value })}
            required
            className={cn(getFieldBorderClass(true, data.matricula))}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor={`contribuinte-${index}`}>Número do Contribuinte</Label>
          <Input
            id={`contribuinte-${index}`}
            value={data.contribuinte}
            onChange={(e) => onChange({ ...data, contribuinte: e.target.value })}
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor={`cartorio-${index}`}>Cartório</Label>
          <Select value={data.cartorio} onValueChange={(value) => onChange({ ...data, cartorio: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione o cartório" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1º Registro de Imóveis</SelectItem>
              <SelectItem value="2">2º Registro de Imóveis</SelectItem>
              <SelectItem value="3">3º Registro de Imóveis</SelectItem>
              <SelectItem value="4">4º Registro de Imóveis</SelectItem>
              <SelectItem value="5">5º Registro de Imóveis</SelectItem>
              <SelectItem value="6">6º Registro de Imóveis</SelectItem>
              <SelectItem value="7">7º Registro de Imóveis</SelectItem>
              <SelectItem value="8">8º Registro de Imóveis</SelectItem>
              <SelectItem value="9">9º Registro de Imóveis</SelectItem>
              <SelectItem value="10">10º Registro de Imóveis</SelectItem>
              <SelectItem value="11">11º Registro de Imóveis</SelectItem>
              <SelectItem value="12">12º Registro de Imóveis</SelectItem>
              <SelectItem value="13">13º Registro de Imóveis</SelectItem>
              <SelectItem value="14">14º Registro de Imóveis</SelectItem>
              <SelectItem value="15">15º Registro de Imóveis</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor={`descricao-${index}`}>
            Descrição do Bem {isRequired('descricao') && <span className="text-destructive">*</span>}
          </Label>
          <Textarea
            id={`descricao-${index}`}
            value={data.descricao}
            onChange={(e) => onChange({ ...data, descricao: e.target.value })}
            rows={4}
            required={isRequired('descricao')}
            className={cn(isRequired('descricao') && !data.descricao && 'border-destructive border-2')}
          />
        </div>
      </div>
    </Card>
  );
};
