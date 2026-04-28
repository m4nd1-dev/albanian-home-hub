import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import PropertyDetail from "@/pages/PropertyDetail";
import { makeProperty, renderWithProviders, setupSupabase, supabaseMock, toastMock } from "@/test/test-utils";

const validPropertyId = "11111111-1111-4111-8111-111111111111";

const property = makeProperty({
  id: validPropertyId,
  title: "Gallery Villa",
  description: "A bright villa with sea views.",
  photos: ["https://img.test/one.jpg", "https://img.test/two.jpg"],
  amenities: ["Parking", "Kopsht"],
  google_maps_url: "",
});

const renderDetail = (id = validPropertyId) => {
  renderWithProviders(
    <Routes>
      <Route path="/property/:id" element={<PropertyDetail />} />
    </Routes>,
    { route: `/property/${id}`, setup: false },
  );
};

describe("property detail", () => {
  it("loads detail content and increments views", async () => {
    setupSupabase({ overrides: { properties: [property] } });

    renderDetail(validPropertyId);

    expect(await screen.findByRole("heading", { name: "Gallery Villa" })).toBeInTheDocument();
    expect(screen.getByText("A bright villa with sea views.")).toBeInTheDocument();
    expect(screen.getByText("Parking")).toBeInTheDocument();
    expect(supabaseMock().rpc).toHaveBeenCalledWith("increment_property_views", { _property_id: validPropertyId });
  });

  it("renders the not found state", async () => {
    setupSupabase({ overrides: { properties: [] } });

    renderDetail();

    expect(await screen.findByRole("heading", { name: "Property not found" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View all listings" })).toHaveAttribute("href", "/properties");
  });

  it("changes the selected gallery photo from thumbnails", async () => {
    setupSupabase({ overrides: { properties: [property] } });

    renderDetail();

    const heroImage = await screen.findByRole("img", { name: "Gallery Villa" });
    expect(heroImage).toHaveAttribute("src", "https://img.test/one.jpg");

    const thumbnailBar = heroImage.closest(".detail-gallery")?.nextElementSibling as HTMLElement;
    await userEvent.click(within(thumbnailBar).getAllByRole("button")[1]);

    expect(screen.getByRole("img", { name: "Gallery Villa" })).toHaveAttribute("src", "https://img.test/two.jpg");
  });

  it("submits property inquiry payload and clears the form", async () => {
    setupSupabase({ overrides: { properties: [property] } });
    supabaseMock().functions.invoke.mockResolvedValue({ data: {}, error: null });

    renderDetail();

    await screen.findByRole("heading", { name: "Gallery Villa" });
    await userEvent.type(screen.getByPlaceholderText("Your name"), "Ada Buyer");
    await userEvent.type(screen.getByPlaceholderText("Email"), "ada@example.com");
    await userEvent.type(screen.getByPlaceholderText("Phone number"), "+355 69 000 111");
    await userEvent.type(screen.getByPlaceholderText("Your message..."), "I would like a viewing.");
    await userEvent.click(screen.getByRole("button", { name: /Send Message/ }));

    await waitFor(() => {
      expect(supabaseMock().functions.invoke).toHaveBeenCalledWith("contact-submit", {
        body: {
          name: "Ada Buyer",
          email: "ada@example.com",
          phone: "+355 69 000 111",
          message: "I would like a viewing.",
          source: "property_inquiry",
          propertyId: validPropertyId,
        },
      });
    });
    expect(toastMock().success).toHaveBeenCalledWith("Message sent successfully! We'll contact you soon.");
    expect(screen.getByPlaceholderText("Your name")).toHaveValue("");
  });
});
