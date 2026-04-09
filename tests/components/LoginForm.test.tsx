import { describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import { LoginForm } from "@/components/auth/LoginForm";

const loginMock = vi.fn();
vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ login: loginMock }),
}));

function renderForm() {
  return render(
    <MemoryRouter>
      <LoginForm />
    </MemoryRouter>,
  );
}

describe("LoginForm", () => {
  it("rejects an invalid email", async () => {
    renderForm();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/email/i), "not-an-email");
    await user.type(screen.getByLabelText(/contraseña/i), "secret");
    await user.click(screen.getByRole("button", { name: /iniciar sesión/i }));

    await waitFor(() => {
      expect(screen.getByText("Email inválido")).toBeInTheDocument();
    });
    expect(loginMock).not.toHaveBeenCalled();
  });

  it("rejects an empty password", async () => {
    renderForm();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/email/i), "operator@klinik.dev");
    await user.click(screen.getByRole("button", { name: /iniciar sesión/i }));

    await waitFor(() => {
      expect(
        screen.getByText("La contraseña es obligatoria"),
      ).toBeInTheDocument();
    });
  });

  it("calls login with valid credentials", async () => {
    loginMock.mockResolvedValueOnce(undefined);
    renderForm();
    const user = userEvent.setup();

    await user.type(screen.getByLabelText(/email/i), "operator@klinik.dev");
    await user.type(screen.getByLabelText(/contraseña/i), "secret123");
    await user.click(screen.getByRole("button", { name: /iniciar sesión/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith("operator@klinik.dev", "secret123");
    });
  });
});
