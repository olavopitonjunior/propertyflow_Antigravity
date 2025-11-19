import { MaskedInput } from "./MaskedInput";

interface CEPInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const CEPInput = ({ value, onChange }: CEPInputProps) => {
  const handleCEPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    
    // Aplicar a máscara manualmente para garantir formato correto
    const cepLimpo = newValue.replace(/\D/g, '');
    let maskedValue = newValue;
    
    if (cepLimpo.length > 5) {
      maskedValue = `${cepLimpo.slice(0, 5)}-${cepLimpo.slice(5, 8)}`;
    } else {
      maskedValue = cepLimpo;
    }
    
    onChange(maskedValue);
  };

  return (
    <MaskedInput
      mask="cep"
      placeholder="00000-000"
      value={value}
      onChange={handleCEPChange}
    />
  );
};
