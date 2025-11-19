import { Input } from "@/components/ui/input";
import { masks } from "@/lib/masks";
import { forwardRef } from "react";

interface MaskedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  mask: 'cpf' | 'cnpj' | 'rg' | 'telefone' | 'cep';
}

export const MaskedInput = forwardRef<HTMLInputElement, MaskedInputProps>(
  ({ mask, onChange, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const maskedValue = masks[mask](e.target.value);
      
      // Create synthetic event with masked value
      Object.defineProperty(e, 'target', {
        writable: true,
        value: { ...e.target, value: maskedValue }
      });
      
      onChange?.(e);
    };

    return <Input ref={ref} onChange={handleChange} {...props} />;
  }
);

MaskedInput.displayName = "MaskedInput";
