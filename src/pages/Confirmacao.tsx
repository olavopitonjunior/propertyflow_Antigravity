import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2 } from "lucide-react";

export default function Confirmacao() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    // Limpar sessionStorage após confirmação
    sessionStorage.clear();
  }, []);

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <CheckCircle2 className="h-20 w-20 text-green-500" />
          </div>
          <CardTitle className="text-3xl">Formulário Enviado com Sucesso!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-center">
          <p className="text-lg text-muted-foreground">
            Seu formulário de compra e venda foi finalizado e enviado.
          </p>
          <p className="text-muted-foreground">
            Os responsáveis receberão uma notificação por email com os detalhes do seu formulário.
          </p>
          <p className="text-sm text-muted-foreground">
            Código de referência: <span className="font-mono font-semibold">{sessionId?.slice(0, 8)}</span>
          </p>
          
          <div className="pt-6 space-y-3">
            <Button 
              size="lg" 
              className="w-full"
              onClick={() => navigate('/')}
            >
              Voltar ao Início
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="w-full"
              onClick={() => window.close()}
            >
              Fechar Janela
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
