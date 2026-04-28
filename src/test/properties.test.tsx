import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Properties from "@/pages/Properties";
import { makeCategory, makeProperty, renderWithProviders, setupSupabase } from "@/test/test-utils";

const renderProperties = () =>
  renderWithProviders(
    <Routes>
      <Route path="/properties" element={<Properties />} />
      <Route path="/property/:id" element={<div>Detail opened</div>} />
    </Routes>,
    { route: "/properties", setup: false },
  );

describe("property listings", () => {
  it("filters listings by search text", async () => {
    setupSupabase({ overrides: { properties: [
      makeProperty({ title: "Central Apartment", location: "Tirana", description: "Sunny balcony" }),
      makeProperty({ id: "22222222-2222-4222-9222-222222222222", title: "Lake Villa", location: "Vlora" }),
    ] } });

    renderProperties();

    expect(await screen.findByText("Central Apartment")).toBeInTheDocument();
    await userEvent.type(screen.getByPlaceholderText("Search by location or name"), "lake");

    expect(screen.getByText("Lake Villa")).toBeInTheDocument();
    expect(screen.queryByText("Central Apartment")).not.toBeInTheDocument();
    expect(screen.getByText("1 properties found")).toBeInTheDocument();
  });

  it("filters listings by property type", async () => {
    setupSupabase({ overrides: { properties: [
      makeProperty({ title: "City Apartment", type: "apartment" }),
      makeProperty({ id: "22222222-2222-4222-9222-222222222222", title: "Family House", type: "house" }),
    ] } });

    renderProperties();

    await screen.findByText("City Apartment");
    await userEvent.selectOptions(screen.getAllByRole("combobox")[0], "house");

    expect(screen.getByText("Family House")).toBeInTheDocument();
    expect(screen.queryByText("City Apartment")).not.toBeInTheDocument();
  });

  it("filters category options by selected type and filters listings by category", async () => {
    setupSupabase({
      overrides: {
        categories: [
          makeCategory({ id: "cat-apartment", name: "Penthouse", type: "apartment" }),
          makeCategory({ id: "cat-house", name: "Family Homes", type: "house" }),
        ],
        properties: [
          makeProperty({ title: "Sky Penthouse", type: "apartment", category_id: "cat-apartment" }),
          makeProperty({
            id: "22222222-2222-4222-9222-222222222222",
            title: "Garden House",
            type: "house",
            category_id: "cat-house",
          }),
        ],
      },
    });

    renderProperties();

    await screen.findByText("Sky Penthouse");
    await userEvent.selectOptions(screen.getAllByRole("combobox")[0], "house");

    expect(screen.queryByRole("option", { name: "Penthouse" })).not.toBeInTheDocument();
    await userEvent.selectOptions(screen.getAllByRole("combobox")[1], "cat-house");

    expect(screen.getByText("Garden House")).toBeInTheDocument();
    expect(screen.queryByText("Sky Penthouse")).not.toBeInTheDocument();
  });

  it("filters listings by the maximum price range control", async () => {
    setupSupabase({ overrides: { properties: [
      makeProperty({ title: "Budget Studio", price_original: 90_000 }),
      makeProperty({
        id: "22222222-2222-4222-9222-222222222222",
        title: "Luxury Villa",
        price_original: 450_000,
      }),
    ] } });

    renderProperties();

    await screen.findByText("Luxury Villa");
    fireEvent.change(screen.getAllByLabelText("Price Range")[1], { target: { value: "100000" } });

    expect(screen.getByText("Budget Studio")).toBeInTheDocument();
    expect(screen.queryByText("Luxury Villa")).not.toBeInTheDocument();
    expect(screen.getByText("100.000 €")).toBeInTheDocument();
  });

  it("sorts listings by price and newest options", async () => {
    setupSupabase({ overrides: { properties: [
      makeProperty({ title: "Affordable Home", price_original: 80_000, created_at: "2024-01-01T00:00:00Z" }),
      makeProperty({
        id: "22222222-2222-4222-9222-222222222222",
        title: "Premium Home",
        price_original: 300_000,
        created_at: "2025-01-01T00:00:00Z",
      }),
    ] } });

    renderProperties();

    await screen.findByText("Affordable Home");
    const cards = () => screen.getAllByRole("article").map((card) => within(card).getByText(/Home$/).textContent);

    expect(cards()).toEqual(["Affordable Home", "Premium Home"]);
    await userEvent.selectOptions(screen.getAllByRole("combobox")[2], "price-desc");
    expect(cards()).toEqual(["Premium Home", "Affordable Home"]);
    await userEvent.selectOptions(screen.getAllByRole("combobox")[2], "newest");
    await waitFor(() => expect(cards()).toEqual(["Premium Home", "Affordable Home"]));
  });
});
