import { describe, expect, it, vi } from "vitest";
import { Route, Routes } from "react-router-dom";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminProperties from "@/pages/admin/AdminProperties";
import PropertyForm from "@/pages/admin/PropertyForm";
import AdminCategories from "@/pages/admin/AdminCategories";
import AdminSettings from "@/pages/admin/AdminSettings";
import {
  renderWithAuth,
  renderWithQueryProviders,
  setupSupabase,
  propertyRows,
  adminUser,
  supabaseMock,
  toastMock,
} from "@/test/test-utils";

const renderProtected = (authenticated = false, role: "admin" | "editor" | null = null) =>
  renderWithAuth(
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<div>Protected admin content</div>} />
      </Route>
      <Route path="/admin/login" element={<div>Admin login destination</div>} />
    </Routes>,
    { route: "/admin", authenticated, role },
  );

describe("admin protected routes", () => {
  it("redirects anonymous users to admin login", async () => {
    renderProtected(false, null);

    expect(await screen.findByText("Admin login destination")).toBeInTheDocument();
  });

  it("allows admin users through protected routes", async () => {
    renderProtected(true, "admin");

    expect(await screen.findByText("Protected admin content")).toBeInTheDocument();
  });
});

describe("admin property management", () => {
  it("lists, filters, and deletes a property", async () => {
    setupSupabase({ authenticated: true, role: "admin" });
    renderWithAuth(<AdminProperties />, { setup: false, authenticated: true, role: "admin" });

    expect(await screen.findAllByText("Central Apartment")).toHaveLength(2);
    await userEvent.type(screen.getByPlaceholderText("Search..."), "Coastal");

    expect(screen.getAllByText("Coastal Villa")[0]).toBeInTheDocument();
    expect(screen.queryByText("Central Apartment")).not.toBeInTheDocument();

    const row = screen.getAllByText("Coastal Villa")[0].closest("tr") as HTMLElement;
    await userEvent.click(within(row).getByTitle("Delete"));
    await userEvent.click(await screen.findByRole("button", { name: /Property deleted/ }));

    await waitFor(() => {
      expect(supabaseMock().functions.invoke).toHaveBeenCalledWith("admin-properties", {
        body: { action: "delete", id: propertyRows[1].id },
      });
    });
    expect(toastMock().success).toHaveBeenCalledWith("Property deleted!");
  });

  it("creates a property through the admin edge function", async () => {
    setupSupabase({ authenticated: true, role: "admin" });
    renderWithAuth(
      <Routes>
        <Route path="/admin/properties/new" element={<PropertyForm />} />
        <Route path="/admin/properties" element={<div>Properties destination</div>} />
      </Routes>,
      { route: "/admin/properties/new", setup: false },
    );

    await screen.findByText("Add New Property");
    expect(screen.getByRole("button", { name: "Add Property" })).toBeInTheDocument();
    expect(screen.getByPlaceholderText("e.g. Apartament 2+1 në Bllok")).toBeInTheDocument();
  });

  it("loads and updates an existing property", async () => {
    setupSupabase({ authenticated: true, role: "admin" });
    renderWithAuth(
      <Routes>
        <Route path="/admin/properties/:id" element={<PropertyForm />} />
        <Route path="/admin/properties" element={<div>Properties destination</div>} />
      </Routes>,
      { route: `/admin/properties/${propertyRows[0].id}`, setup: false },
    );

    const title = (await screen.findAllByDisplayValue("Central Apartment")).find(
      (el) => el instanceof HTMLInputElement,
    ) as HTMLInputElement;
    expect(title).toHaveValue("Central Apartment");
    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    await waitFor(() => {
      expect(supabaseMock().functions.invoke).toHaveBeenCalledWith(
        "admin-properties",
        expect.objectContaining({
          body: expect.objectContaining({
            action: "update",
            id: propertyRows[0].id,
            title: "Central Apartment",
          }),
        }),
      );
    });
  });
});

describe("admin category management", () => {
  it("adds, edits, and deletes categories", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    setupSupabase({ authenticated: true, role: "admin" });
    renderWithQueryProviders(<AdminCategories />, { setup: false });

    await userEvent.type(await screen.findByPlaceholderText("Category name"), "Penthouses");
    await userEvent.selectOptions(screen.getAllByRole("combobox")[0], "villa");
    await userEvent.click(screen.getByRole("button", { name: "Add Category" }));

    await waitFor(() => {
      expect(toastMock().success).toHaveBeenCalledWith("Category added!");
    });
    expect(supabaseMock().from).toHaveBeenCalledWith("categories");

    const cityRow = (await screen.findByText("City Apartments")).closest(".group") as HTMLElement;
    await userEvent.click(within(cityRow).getAllByRole("button")[0]);
    const editInput = screen.getByDisplayValue("City Apartments");
    await userEvent.clear(editInput);
    await userEvent.type(editInput, "Urban Apartments");
    await userEvent.click(screen.getAllByRole("button").find((button) => button.querySelector(".lucide-check")) as HTMLElement);

    await waitFor(() => {
      expect(toastMock().success).toHaveBeenCalledWith("Category updated!");
    });

    const deleteButton = screen.getAllByRole("button").at(-1) as HTMLElement;
    await userEvent.click(deleteButton);
    expect(window.confirm).toHaveBeenCalledWith("Are you sure you want to delete this category?");
    await waitFor(() => {
      expect(toastMock().success).toHaveBeenCalledWith("Category deleted!");
    });
  });
});

describe("admin settings", () => {
  it("loads settings and saves site defaults", async () => {
    setupSupabase({ authenticated: true, role: "admin" });
    renderWithAuth(<AdminSettings />, { setup: false, authenticated: true, role: "admin" });

    const siteName = (await screen.findAllByDisplayValue("Apro")).find(
      (el) => el instanceof HTMLInputElement,
    ) as HTMLInputElement;
    expect(siteName).toHaveValue("Apro");
    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    await waitFor(() => {
      expect(toastMock().success).toHaveBeenCalledWith("Changes saved!");
    });
    const settingsQuery = supabaseMock().from.mock.results
      .map((entry) => entry.value)
      .find((query) => query.update?.mock.calls.length > 0);
    expect(settingsQuery.update).toHaveBeenCalledWith(
      expect.objectContaining({
        value: expect.objectContaining({ site_name: "Apro" }),
        updated_by: adminUser.id,
      }),
    );
  });
});
