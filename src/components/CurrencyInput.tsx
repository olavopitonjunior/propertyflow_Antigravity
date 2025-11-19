import { Input } from "@/components/ui/input";
import { forwardRef, useState, useEffect } from "react";

interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  value: string | number;
  onChange: (value: string) => void;
}

export const CurrencyInput = forwardRef<HTMLInputElement, CurrencyInputProps>(
  ({ value, onChange, ...props }, ref) => {
    const [displayValue, setDisplayValue] = useState('');

    useEffect(() => {
      // Formatar valor inicial
      const numValue = typeof value === 'string' ? parseFloat(value) || 0 : value;
      setDisplayValue(formatCurrency(numValue));
    }, [value]);

    const formatCurrency = (num: number): string => {
      return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 2,
      }).format(num);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let inputValue = e.target.value;
      
      // Remove tudo exceto números
      const numericValue = inputValue.replace(/\D/g, '');
      
      // Converte para número (divide por 100 para adicionar os centavos)
      const num = parseInt(numericValue || '0', 10) / 100;
      
      // Formata e atualiza o display
      const formatted = formatCurrency(num);
      setDisplayValue(formatted);
      
      // Retorna o valor numérico como string
      onChange(num.toString());
    };

    return (
      <Input
        {...props}
        ref={ref}
        type="text"
        value={displayValue}
        onChange={handleChange}
        placeholder="R$ 0,00"
      />
    );
  }
);

CurrencyInput.displayName = 'CurrencyInput';
