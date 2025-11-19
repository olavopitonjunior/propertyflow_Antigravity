/**
 * Helper para validação visual de campos obrigatórios
 * Retorna classes CSS para borda vermelha (erro) ou verde (sucesso)
 */
export const getFieldBorderClass = (
  isRequired: boolean,
  value: any,
  hasError?: boolean
): string => {
  if (!isRequired) return "";
  
  if (hasError) return "border-destructive border-2";
  
  // Verifica se o campo está vazio
  if (!value || value === "" || value === null || value === undefined) {
    return "border-destructive border-2";
  }
  
  // Se é um array, verifica se tem itens
  if (Array.isArray(value) && value.length === 0) {
    return "border-destructive border-2";
  }
  
  // Campo preenchido corretamente
  return "border-success border-2";
};
