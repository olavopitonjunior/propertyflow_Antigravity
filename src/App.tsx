import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminRoute } from "@/components/AdminRoute";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import UpdatePassword from "./pages/UpdatePassword";
import Dashboard from "./pages/Dashboard";
import Configuracoes from "./pages/Configuracoes";
import Usuarios from "./pages/Usuarios";
import Documentos from "./pages/Documentos";
import Inicio from "./pages/Inicio";
import ImovelPagamento from "./pages/ImovelPagamento";
import Partes from "./pages/Partes";
import DetalhesNegocio from "./pages/DetalhesNegocio";
import Resumo from "./pages/Resumo";
import Confirmacao from "./pages/Confirmacao";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/reset-password/update" element={<UpdatePassword />} />
          
        {/* Rotas protegidas */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/configuracoes" element={<Configuracoes />} />
        </Route>

        {/* Rotas admin */}
        <Route element={<AdminRoute />}>
          <Route path="/dashboard/usuarios" element={<Usuarios />} />
          <Route path="/dashboard/documentos" element={<Documentos />} />
        </Route>
          
          {/* Rotas públicas do formulário */}
          <Route path="/formulario/:sessionId" element={<Inicio />} />
          <Route path="/formulario/:sessionId/imovel-pagamento" element={<ImovelPagamento />} />
          <Route path="/formulario/:sessionId/partes" element={<Partes />} />
          <Route path="/formulario/:sessionId/detalhes-negocio" element={<DetalhesNegocio />} />
          <Route path="/formulario/:sessionId/resumo" element={<Resumo />} />
          <Route path="/formulario/:sessionId/confirmacao" element={<Confirmacao />} />
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
