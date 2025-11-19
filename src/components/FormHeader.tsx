import { FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formSteps, getStepPath } from "@/lib/formSteps";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface FormHeaderProps {
  title: string;
  description: string;
  currentStep: number;
  totalSteps: number;
  sessionId?: string;
}

export const FormHeader = ({ title, description, currentStep, totalSteps, sessionId }: FormHeaderProps) => {
  const navigate = useNavigate();

  const handleStepClick = (step: number) => {
    // Permitir navegar apenas para etapas anteriores ou atual
    if (step <= currentStep && sessionId) {
      const path = getStepPath(step, sessionId);
      if (path) {
        navigate(path);
      }
    }
  };

  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-3 bg-primary/10 rounded-lg">
          <FileText className="h-8 w-8 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-foreground">{title}</h1>
          <p className="text-muted-foreground mt-1">{description}</p>
        </div>
      </div>
      
      <TooltipProvider>
        <div className="flex gap-2 mt-6">
          {formSteps.map((formStep, index) => {
            const isCompleted = formStep.step < currentStep;
            const isCurrent = formStep.step === currentStep;
            const isClickable = formStep.step <= currentStep && sessionId;
            
            return (
              <Tooltip key={index}>
                <TooltipTrigger asChild>
                  <div
                    onClick={() => isClickable && handleStepClick(formStep.step)}
                    className={cn(
                      "h-1.5 flex-1 rounded-full transition-all",
                      isCompleted && "bg-primary cursor-pointer hover:bg-primary/80",
                      isCurrent && "bg-primary cursor-pointer hover:bg-primary/80",
                      !isClickable && "bg-muted cursor-not-allowed",
                      isClickable && "cursor-pointer"
                    )}
                  />
                </TooltipTrigger>
                <TooltipContent>
                  <p>{formStep.shortTitle}</p>
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </TooltipProvider>
    </div>
  );
};
