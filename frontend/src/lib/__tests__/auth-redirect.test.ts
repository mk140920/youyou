import { describe, expect, it } from "vitest";

import {
  authNextFromLocation,
  bienvenuePath,
  loginPath,
  resolveOnboardingDestination,
  resolvePostAuthPath,
  safeNextPath,
  signupPath,
} from "@/lib/auth-redirect";

describe("loginPath", () => {
  it("returns plain connexion without next", () => {
    expect(loginPath()).toBe("/connexion");
    expect(loginPath(null)).toBe("/connexion");
  });

  it("encodes next destination", () => {
    expect(loginPath("/annonces/42")).toBe("/connexion?next=%2Fannonces%2F42");
    expect(loginPath("/transactions?tab=buyer")).toBe(
      "/connexion?next=%2Ftransactions%3Ftab%3Dbuyer"
    );
  });

  it("ignores auth routes as next", () => {
    expect(loginPath("/connexion")).toBe("/connexion");
    expect(loginPath("/inscription?foo=1")).toBe("/connexion");
  });
});

describe("signupPath", () => {
  it("encodes next destination", () => {
    expect(signupPath("/favoris")).toBe("/inscription?next=%2Ffavoris");
  });
});

describe("bienvenuePath", () => {
  it("returns plain bienvenue for home and bienvenue paths", () => {
    expect(bienvenuePath("/")).toBe("/bienvenue");
    expect(bienvenuePath("/bienvenue")).toBe("/bienvenue");
  });

  it("preserves deep link", () => {
    expect(bienvenuePath("/publier")).toBe("/bienvenue?next=%2Fpublier");
  });
});

describe("safeNextPath", () => {
  it("rejects unsafe or auth paths", () => {
    expect(safeNextPath(null)).toBe("/");
    expect(safeNextPath("//evil.com")).toBe("/");
    expect(safeNextPath("/connexion")).toBe("/");
    expect(safeNextPath("https://evil.com")).toBe("/");
  });

  it("accepts internal paths", () => {
    expect(safeNextPath("/messages/3")).toBe("/messages/3");
    expect(safeNextPath("/transactions?tab=seller")).toBe("/transactions?tab=seller");
  });
});

describe("resolvePostAuthPath", () => {
  it("routes incomplete onboarding to bienvenue with next", () => {
    expect(resolvePostAuthPath({ onboarding_completed: false }, "/publier")).toBe(
      "/bienvenue?next=%2Fpublier"
    );
  });

  it("skips bienvenue loop when already targeting bienvenue", () => {
    expect(resolvePostAuthPath({ onboarding_completed: false }, "/bienvenue")).toBe("/bienvenue");
  });

  it("returns next when onboarding is done", () => {
    expect(resolvePostAuthPath({ onboarding_completed: true }, "/favoris")).toBe("/favoris");
  });
});

describe("resolveOnboardingDestination", () => {
  it("prefers explicit deep link", () => {
    expect(resolveOnboardingDestination({ user_type: "acheteur" }, "/favoris")).toBe("/favoris");
  });

  it("defaults vendeur pro to publier", () => {
    expect(resolveOnboardingDestination({ user_type: "vendeur_pro" }, null)).toBe("/publier");
  });

  it("defaults acheteur to home", () => {
    expect(resolveOnboardingDestination({ user_type: "acheteur" }, "/")).toBe("/");
  });
});

describe("authNextFromLocation", () => {
  it("combines pathname and search", () => {
    expect(authNextFromLocation("/", "")).toBe("/");
    expect(authNextFromLocation("/transactions", "tab=buyer")).toBe("/transactions?tab=buyer");
  });
});
