export interface FormStep {
  step: number;
  title: string;
  shortTitle: string;
  path: string;
}

export const formSteps: FormStep[] = [
  {
    step: 1,
    title: "Dados do Corretor",
    shortTitle: "Corretor",
    path: "/formulario/{sessionId}"
  },
  {
    step: 2,
    title: "Imóvel e Pagamento",
    shortTitle: "Imóvel",
    path: "/formulario/{sessionId}/imovel-pagamento"
  },
  {
    step: 3,
    title: "Partes do Contrato",
    shortTitle: "Partes",
    path: "/formulario/{sessionId}/partes"
  },
  {
    step: 4,
    title: "Detalhes do Negócio",
    shortTitle: "Detalhes",
    path: "/formulario/{sessionId}/detalhes-negocio"
  },
  {
    step: 5,
    title: "Resumo e Finalização",
    shortTitle: "Resumo",
    path: "/formulario/{sessionId}/resumo"
  }
];

export const getStepPath = (step: number, sessionId: string): string => {
  const formStep = formSteps.find(s => s.step === step);
  return formStep ? formStep.path.replace('{sessionId}', sessionId) : '';
};
