import { describe, expect, it } from "vitest";
import { Route, Routes } from "react-router-dom";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Index from "@/pages/Index";
import Properties from "@/pages/Properties";
import PropertyDetail from "@/pages/PropertyDetail";
import Contact from "@/pages/Contact";
import { createContactSubmitHandler } from "@/lib/contact-submit";
import AdminLogin from "@/pages/admin/AdminLogin";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminProperties from "@/pages/admin/AdminProperties";
import PropertyForm from "@/pages/admin/PropertyForm";
import { renderWithAuth, setupSupabase, supabaseMock } from "@/test/test-utils";

const PublicSmokeRoutes = () => (
  <Routes>
    <Route path="/" element={<Index />} />
    <Route path="/properties" element={<Properties />} />
    <Route path="/property/:id" element={<PropertyDetail />} />
    <Route path="/contact" element={<Contact />} />
  </Routes>
);

describe("public end-to-end smoke flows", () => {
  it("navigates home to listings to property detail", async () => {
    setupSupabase();
    renderWithAuth(<PublicSmokeRoutes />, { route: "/", setup: false });

    await screen.findAllByText("Central Apartment");
    await userEvent.click(screen.getByRole("link", { name: "Properties" }));
    const listingCard = (await screen.findByText("Coastal Villa")).closest("article") as HTMLElement;
    await userEvent.click(listingCard);

    expect(await screen.findByRole("heading", { name: "Coastal Villa" })).toBeInTheDocument();
  });

  it("submits the contact smoke flow", async () => {
    supabaseMock().functions.invoke.mockResolvedValue({ data: {}, error: null });
    await createContactSubmitHandler({
      form: { name: "Smoke Tester", email: "smoke@example.com", phone: "", message: "Smoke contact message." },
      setSending: () => {},
      resetForm: () => {},
      successMessage: "Message sent successfully!",
      errorMessage: "Failed to send message",
    })({ preventDefault: () => {} } as React.FormEvent);

    expect(supabaseMock().functions.invoke).toHaveBeenCalledWith("contact-submit", {
      body: expect.objectContaining({ source: "contact", email: "smoke@example.com" }),
    });
  });
});

const AdminSmokeRoutes = () => (
  <Routes>
    <Route path="/admin" element={<div>Admin destination</div>} />
    <Route path="/admin/login" element={<AdminLogin />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/admin/properties" element={<AdminProperties />} />
      <Route path="/admin/properties/new" element={<PropertyForm />} />
      <Route path="/admin/properties/:id" element={<PropertyForm />} />
    </Route>
  </Routes>
);

describe("admin end-to-end smoke flows", () => {
  it("logs in through the admin login form", async () => {
    setupSupabase({ authenticated: false, role: null });
    renderWithAuth(<AdminSmokeRoutes />, { route: "/admin/login", setup: false });

    const inputs = await screen.findAllByRole("textbox");
    await userEvent.type(inputs[0], "admin@example.com");
    await userEvent.type(document.querySelector('input[type="password"]') as HTMLInputElement, "secret123");
    await userEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => {
      expect(supabaseMock().auth.signInWithPassword).toHaveBeenCalledWith({
        email: "admin@example.com",
        password: "secret123",
      });
    });
  });

  it("loads the protected admin property surface", async () => {
    setupSupabase({ authenticated: true, role: "admin" });
    renderWithAuth(<AdminProperties />, { route: "/admin/properties", setup: false });

    expect(await screen.findAllByText("Central Apartment")).not.toHaveLength(0);
    expect(screen.getByRole("link", { name: /Add Property/ })).toBeInTheDocument();
  });
});
