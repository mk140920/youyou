// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { safeRouterPush, safeRouterReplace } from "@/lib/safe-router";

describe("safeRouterReplace", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("defers router.replace to the next tick", () => {
    const replace = vi.fn();
    safeRouterReplace({ replace }, "/connexion?next=%2Ffavoris");
    expect(replace).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(replace).toHaveBeenCalledWith("/connexion?next=%2Ffavoris", undefined);
  });

  it("falls back to location.assign when replace throws", () => {
    const replace = vi.fn(() => {
      throw new Error("router not ready");
    });
    const assign = vi.fn();
    vi.stubGlobal("location", { assign } as unknown as Location);

    safeRouterReplace({ replace }, "/bienvenue");
    vi.runAllTimers();

    expect(assign).toHaveBeenCalledWith("/bienvenue");
  });
});

describe("safeRouterPush", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("defers router.push to the next tick", () => {
    const push = vi.fn();
    safeRouterPush({ push }, "/messages/12");
    expect(push).not.toHaveBeenCalled();
    vi.runAllTimers();
    expect(push).toHaveBeenCalledWith("/messages/12", undefined);
  });

  it("falls back to location.assign when push throws", () => {
    const push = vi.fn(() => {
      throw new Error("router not ready");
    });
    const assign = vi.fn();
    vi.stubGlobal("location", { assign } as unknown as Location);

    safeRouterPush({ push }, "/publier");
    vi.runAllTimers();

    expect(assign).toHaveBeenCalledWith("/publier");
  });
});
