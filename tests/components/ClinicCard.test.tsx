import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { ClinicCard } from "@/components/dashboard/ClinicCard";
import { makeClinic } from "@/test/fixtures";

const navigateMock = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom",
  );
  return { ...actual, useNavigate: () => navigateMock };
});

function renderCard(clinic = makeClinic()) {
  return render(
    <MemoryRouter>
      <ClinicCard clinic={clinic} />
    </MemoryRouter>,
  );
}

describe("ClinicCard", () => {
  it("renders the clinic name and an Operativo badge for green status", () => {
    renderCard(makeClinic({ name: "Clínica Demo", status: "green" }));
    expect(screen.getByText("Clínica Demo")).toBeInTheDocument();
    expect(screen.getByText("Operativo")).toBeInTheDocument();
  });

  it("shows Crítico for red status and the active alerts count", () => {
    renderCard(
      makeClinic({
        name: "Clínica Roja",
        status: "red",
        active_alerts: 4,
        critical_alerts: 2,
      }),
    );
    expect(screen.getByText("Crítico")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("navigates to the clinic detail when clicked", () => {
    navigateMock.mockClear();
    renderCard(makeClinic({ id: "abc-123", name: "Clic Me" }));
    fireEvent.click(screen.getByText("Clic Me"));
    expect(navigateMock).toHaveBeenCalledWith("/clinics/abc-123");
  });

  it("shows Sin datos label for gray clinics", () => {
    renderCard(makeClinic({ status: "gray", last_seen: null }));
    expect(screen.getByText("Sin datos")).toBeInTheDocument();
  });
});
