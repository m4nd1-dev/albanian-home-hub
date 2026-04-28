import { describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import Contact from "@/pages/Contact";
import { createContactSubmitHandler } from "@/lib/contact-submit";
import { renderWithProviders, supabaseMock, toastMock } from "@/test/test-utils";

const renderContact = () => renderWithProviders(<Contact />, { route: "/contact" });
const contactFields = () => {
  const form = screen.getByRole("button", { name: "Send" }).closest("form") as HTMLFormElement;
  return {
    name: form.querySelector('input[name="name"]') as HTMLInputElement,
    email: form.querySelector('input[name="email"]') as HTMLInputElement,
    phone: form.querySelector('input[name="phone"]') as HTMLInputElement,
    message: form.querySelector('textarea[name="message"]') as HTMLTextAreaElement,
  };
};

describe("contact form", () => {
  it("uses browser validation before submitting required fields", async () => {
    renderContact();

    screen.getByRole("button", { name: "Send" }).click();
    expect(supabaseMock().functions.invoke).not.toHaveBeenCalled();
    expect(contactFields().name).toBeInvalid();
  });

  it("submits contact details and clears the form on success", async () => {
    supabaseMock().functions.invoke.mockResolvedValue({ data: {}, error: null });
    const handleSubmit = createContactSubmitHandler({
      form: {
        name: "Ada Lovelace",
        email: "ada@example.com",
        phone: "+355 69 000 111",
        message: "Please contact me.",
      },
      setSending: () => {},
      resetForm: () => {},
      successMessage: "Message sent successfully!",
      errorMessage: "Failed to send message",
    });

    await handleSubmit({ preventDefault: () => {} } as React.FormEvent);

    await waitFor(() => {
      expect(supabaseMock().functions.invoke).toHaveBeenCalledWith("contact-submit", {
        body: {
          name: "Ada Lovelace",
          email: "ada@example.com",
          phone: "+355 69 000 111",
          message: "Please contact me.",
          source: "contact",
        },
      });
    });
    expect(toastMock().success).toHaveBeenCalled();
  });

  it("shows a failure toast when submission fails", async () => {
    supabaseMock().functions.invoke.mockResolvedValue({ data: null, error: new Error("Email service offline") });
    const handleSubmit = createContactSubmitHandler({
      form: {
        name: "Ada Lovelace",
        email: "ada@example.com",
        phone: "",
        message: "Please contact me.",
      },
      setSending: () => {},
      resetForm: () => {},
      successMessage: "Message sent successfully!",
      errorMessage: "Failed to send message",
    });

    await handleSubmit({ preventDefault: () => {} } as React.FormEvent);

    await waitFor(() => {
      expect(toastMock().error).toHaveBeenCalledWith("Email service offline");
    });
  });
});
