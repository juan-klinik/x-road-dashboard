/**
 * Verifies the refresh-on-401 flow in `apiFetch`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { apiGet } from "@/api/client";
import { useAuthStore } from "@/store/auth";

describe("api client refresh flow", () => {
  beforeEach(() => {
    useAuthStore.setState({
      accessToken: "old-token",
      refreshToken: "refresh-token",
      user: null,
      status: "authenticated",
      error: null,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("retries the request after a successful token refresh", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");

    fetchMock.mockImplementationOnce(async () =>
      new Response(JSON.stringify({ detail: "expired" }), { status: 401 }),
    );
    fetchMock.mockImplementationOnce(async () =>
      new Response(
        JSON.stringify({
          access_token: "new-token",
          refresh_token: "new-refresh",
          token_type: "bearer",
        }),
        { status: 200 },
      ),
    );
    fetchMock.mockImplementationOnce(async () =>
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const result = await apiGet<{ ok: boolean }>("/api/v1/dashboard");

    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(useAuthStore.getState().accessToken).toBe("new-token");
    expect(useAuthStore.getState().refreshToken).toBe("new-refresh");
  });

  it("logs out when the refresh call fails", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");

    fetchMock.mockImplementationOnce(async () =>
      new Response(JSON.stringify({ detail: "expired" }), { status: 401 }),
    );
    fetchMock.mockImplementationOnce(async () =>
      new Response(JSON.stringify({ detail: "invalid" }), { status: 401 }),
    );

    await expect(apiGet("/api/v1/dashboard")).rejects.toThrow();
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().status).toBe("unauthenticated");
  });
});
