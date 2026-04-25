import React, { Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

// Lazy loaded pages
const Index = React.lazy(() => import("./pages/Index.tsx"));
const NotFound = React.lazy(() => import("./pages/NotFound.tsx"));
const Signup = React.lazy(() => import("./pages/Signup.tsx"));
const Login = React.lazy(() => import("./pages/Login.tsx"));
const Dashboard = React.lazy(() => import("./pages/Dashboard.tsx"));
const Complaints = React.lazy(() => import("./pages/Complaints.tsx"));
const ComplaintForm = React.lazy(() => import("./pages/ComplaintForm.tsx"));
const SuperAdmin = React.lazy(() => import("./pages/SuperAdmin.tsx"));

const queryClient = new QueryClient();

// Simple Spinner Component
const SimpleSpinner = () => (
  <div className="min-h-screen flex items-center justify-center bg-navy">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-gold border-t-transparent" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Suspense fallback={<SimpleSpinner />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/complaints" element={<Complaints />} />
            <Route path="/c/:slug" element={<ComplaintForm />} />
            <Route path="/superadmin" element={<SuperAdmin />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

