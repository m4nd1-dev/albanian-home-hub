import { lazy, Suspense } from "react";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";

const Index = lazy(() => import("./pages/Index"));
const Properties = lazy(() => import("./pages/Properties"));
const PropertyDetail = lazy(() => import("./pages/PropertyDetail"));
const Contact = lazy(() => import("./pages/Contact"));
const Privacy = lazy(() => import("./pages/Privacy"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminProperties = lazy(() => import("./pages/admin/AdminProperties"));
const PropertyForm = lazy(() => import("./pages/admin/PropertyForm"));
const AdminCategories = lazy(() => import("./pages/admin/AdminCategories"));
const AdminInquiries = lazy(() => import("./pages/admin/AdminInquiries"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));

const queryClient = new QueryClient();

const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { path: "/", element: <Index /> },
        { path: "/properties", element: <Properties /> },
        { path: "/property/:id", element: <PropertyDetail /> },
        { path: "/contact", element: <Contact /> },
        { path: "/privacy", element: <Privacy /> },
      ],
    },
    { path: "/admin/login", element: <AdminLogin /> },
    { path: "/forgot-password", element: <ForgotPassword /> },
    { path: "/reset-password", element: <ResetPassword /> },
    {
      element: <ProtectedRoute />,
      children: [
        {
          element: <AdminLayout />,
          children: [
            { path: "/admin", element: <AdminDashboard /> },
            { path: "/admin/properties", element: <AdminProperties /> },
            { path: "/admin/properties/:id", element: <PropertyForm /> },
            { path: "/admin/categories", element: <AdminCategories /> },
            { path: "/admin/inquiries", element: <AdminInquiries /> },
            { path: "/admin/users", element: <AdminUsers /> },
            { path: "/admin/settings", element: <AdminSettings /> },
          ],
        },
      ],
    },
    { path: "*", element: <NotFound /> },
  ],
  {
    future: {
      v7_relativeSplatPath: true,
    },
  },
);

const RouteFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-muted text-muted-foreground text-lg">
    Loading…
  </div>
);

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <LanguageProvider>
          <AuthProvider>
            <Suspense fallback={<RouteFallback />}>
              <RouterProvider
                router={router}
                future={{
                  v7_startTransition: true,
                }}
              />
            </Suspense>
          </AuthProvider>
        </LanguageProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
