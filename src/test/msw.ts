/**
 * Reusable MSW handlers for higher-level tests. Import from individual specs as
 * needed and start a server with `setupServer(...handlers)`.
 */
import { http, HttpResponse } from "msw";

import { makeDashboard } from "./fixtures";

export const handlers = [
  http.post("*/api/v1/auth/login", () =>
    HttpResponse.json({
      access_token: "test-access",
      refresh_token: "test-refresh",
      token_type: "bearer",
    }),
  ),
  http.post("*/api/v1/auth/refresh", () =>
    HttpResponse.json({
      access_token: "refreshed-access",
      refresh_token: "refreshed-refresh",
      token_type: "bearer",
    }),
  ),
  http.get("*/api/v1/auth/me", () =>
    HttpResponse.json({
      id: "u1",
      email: "admin@klinik.dev",
      full_name: "Admin",
      role: "admin",
      is_active: true,
      created_at: new Date().toISOString(),
    }),
  ),
  http.get("*/api/v1/dashboard", () => HttpResponse.json(makeDashboard())),
  http.get("*/api/v1/alerts", () => HttpResponse.json([])),
  http.get("*/api/v1/certificates", () => HttpResponse.json([])),
];
