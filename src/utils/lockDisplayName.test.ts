import { describe, expect, it } from "vitest";
import { getLockDisplayName } from "./lockDisplayName";

describe("getLockDisplayName", () => {
  it("translates generic lock names", () => {
    expect(getLockDisplayName("fr", "Lock")).toBe("Écluse");
    expect(getLockDisplayName("en", "Lock")).toBe("Lock");
    expect(getLockDisplayName("fr", "")).toBe("Écluse");
  });

  it("translates numbered lock names", () => {
    expect(getLockDisplayName("fr", "Lock 3 — Canal du Rhône")).toBe("Écluse 3 — Canal du Rhône");
    expect(getLockDisplayName("fr", "Lock 12")).toBe("Écluse 12");
  });

  it("keeps named locks unchanged", () => {
    expect(getLockDisplayName("fr", "Écluse de Saint-Jean")).toBe("Écluse de Saint-Jean");
  });
});
