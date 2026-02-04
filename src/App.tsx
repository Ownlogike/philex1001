import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Inventory from "./pages/Inventory";
import Receiving from "./pages/Receiving";
import Outbound from "./pages/Outbound";
import Clients from "./pages/Clients";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Dashboard */}
          <Route path="/" element={<Index />} />
          <Route path="/dashboard/movements" element={<Index />} />
          <Route path="/dashboard/alerts" element={<Index />} />
          <Route path="/dashboard/stats" element={<Index />} />

          {/* Inventory */}
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/inventory/lots" element={<Inventory />} />
          <Route path="/inventory/locations" element={<Inventory />} />
          <Route path="/inventory/adjustments" element={<Inventory />} />
          <Route path="/inventory/cycle" element={<Inventory />} />

          {/* Receiving */}
          <Route path="/receiving" element={<Receiving />} />
          <Route path="/receiving/goods" element={<Receiving />} />
          <Route path="/receiving/putaway" element={<Receiving />} />

          {/* Outbound */}
          <Route path="/outbound" element={<Outbound />} />
          <Route path="/outbound/pickpack" element={<Outbound />} />
          <Route path="/outbound/dispatch" element={<Outbound />} />
          <Route path="/outbound/rts" element={<Outbound />} />

          {/* Clients */}
          <Route path="/clients" element={<Clients />} />
          <Route path="/clients/ledger" element={<Clients />} />
          <Route path="/clients/handlers" element={<Clients />} />
          <Route path="/clients/credit" element={<Clients />} />

          {/* Reports */}
          <Route path="/reports" element={<Reports />} />
          <Route path="/reports/movement" element={<Reports />} />
          <Route path="/reports/expiry" element={<Reports />} />
          <Route path="/reports/lowstock" element={<Reports />} />
          <Route path="/reports/damage" element={<Reports />} />

          {/* Settings */}
          <Route path="/settings" element={<Settings />} />
          <Route path="/settings/products" element={<Settings />} />
          <Route path="/settings/locations" element={<Settings />} />
          <Route path="/settings/branches" element={<Settings />} />
          <Route path="/settings/system" element={<Settings />} />

          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
