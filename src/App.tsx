import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Chatbot } from "@/components/chatbot";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import AboutPage from "./pages/AboutPage";
import FAQPage from "./pages/FAQPage";
import ContactPage from "./pages/ContactPage";
import OpportunitiesPage from "./pages/OpportunitiesPage";
import OpportunityDetailPage from "./pages/OpportunityDetailPage";
import VolunteerDashboard from "./pages/VolunteerDashboard";
import VolunteerSaved from "./pages/VolunteerSaved";
import VolunteerApplied from "./pages/VolunteerApplied";
import VolunteerProfile from "./pages/VolunteerProfile";
import CompanyDashboard from "./pages/CompanyDashboard";
import CompanyOpportunities from "./pages/CompanyOpportunities";
import CompanyApplicants from "./pages/CompanyApplicants";
import CompanyProfile from "./pages/CompanyProfile";
import PublicVolunteerProfile from "./pages/PublicVolunteerProfile";
import PublicCompanyProfile from "./pages/PublicCompanyProfile";
import AdminDashboard from "./pages/AdminDashboard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/faq" element={<FAQPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/auth/login" element={<LoginPage />} />
              <Route path="/auth/signup" element={<SignupPage />} />
              <Route path="/volunteer/:id" element={<PublicVolunteerProfile />} />
              <Route path="/company/:id" element={<PublicCompanyProfile />} />
              <Route path="/opportunities" element={<OpportunitiesPage />} />
              <Route path="/opportunities/:id" element={<OpportunityDetailPage />} />
              <Route path="/dashboard/volunteer" element={<ProtectedRoute requiredRole="volunteer"><VolunteerDashboard /></ProtectedRoute>} />
              <Route path="/dashboard/volunteer/saved" element={<ProtectedRoute requiredRole="volunteer"><VolunteerSaved /></ProtectedRoute>} />
              <Route path="/dashboard/volunteer/applied" element={<ProtectedRoute requiredRole="volunteer"><VolunteerApplied /></ProtectedRoute>} />
              <Route path="/dashboard/volunteer/profile" element={<ProtectedRoute requiredRole="volunteer"><VolunteerProfile /></ProtectedRoute>} />
              <Route path="/dashboard/company" element={<ProtectedRoute requiredRole="organization"><CompanyDashboard /></ProtectedRoute>} />
              <Route path="/dashboard/company/opportunities" element={<ProtectedRoute requiredRole="organization"><CompanyOpportunities /></ProtectedRoute>} />
              <Route path="/dashboard/company/applicants" element={<ProtectedRoute requiredRole="organization"><CompanyApplicants /></ProtectedRoute>} />
              <Route path="/dashboard/company/profile" element={<ProtectedRoute requiredRole="organization"><CompanyProfile /></ProtectedRoute>} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Chatbot />
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
