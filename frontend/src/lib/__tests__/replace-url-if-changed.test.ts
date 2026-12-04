// @vitest-environment happy-dom

import { describe, expect, it, vi } from "vitest";

import { replaceUrlIfChanged } from "@/lib/replace-url-if-changed";

describe("replaceUrlIfChanged", () => {
  it("skips replace when url is unchanged", () => {
    const replace = vi.fn();
    replaceUrlIfChanged({ replace }, "/", "category=robe", "/?category=robe");
    expect(replace).not.toHaveBeenCalled();
  });

  it("replaces when search params change", () => {
    vi.useFakeTimers();
    const replace = vi.fn();
    replaceUrlIfChanged({ replace }, "/", "", "/?category=robe");
    vi.runAllTimers();
    expect(replace).toHaveBeenCalledWith("/?category=robe", undefined);
    vi.useRealTimers();
  });

  it("replaces when pathname changes", () => {
    vi.useFakeTimers();
    const replace = vi.fn();
    replaceUrlIfChanged({ replace }, "/vendeurs", "q=friperie", "/");
    vi.runAllTimers();
    expect(replace).toHaveBeenCalledWith("/", undefined);
    vi.useRealTimers();
  });
});
