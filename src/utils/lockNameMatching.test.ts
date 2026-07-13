import { describe, expect, it } from "vitest";
import { lockNumbersConflict, shouldMergeDuplicateLocks } from "./lockNameMatching";

describe("shouldMergeDuplicateLocks", () => {
  it("keeps consecutive double-lock chambers separate", () => {
    expect(
      shouldMergeDuplicateLocks("Écluse n°1 de La Villette", "Écluse n°2 de La Villette", {
        leftWaterway: "Canal Saint-Martin",
        rightWaterway: "Canal Saint-Martin",
      }),
    ).toBe(false);

    expect(
      shouldMergeDuplicateLocks("Écluse n°3 des Morts", "Écluse n°4 des Morts", {
        leftWaterway: "Canal Saint-Martin",
        rightWaterway: "Canal Saint-Martin",
      }),
    ).toBe(false);
  });

  it("merges unnamed lock gates with a nearby named lock", () => {
    expect(
      shouldMergeDuplicateLocks("Lock", "Écluse n°4 des Morts", {
        leftWaterway: "lock_gate",
        rightWaterway: "Canal Saint-Martin",
      }),
    ).toBe(true);
  });

  it("merges cross-source aliases for the same lock", () => {
    expect(
      shouldMergeDuplicateLocks("Écluse de l'Arsenal", "Écluse n°9 de l'Arsenal", {
        leftWaterway: "Canal Saint-Martin",
        rightWaterway: "Canal Saint-Martin",
      }),
    ).toBe(true);
  });

  it("detects conflicting lock numbers", () => {
    expect(lockNumbersConflict("Écluse n°7 du Temple", "Écluse n°8 du Temple")).toBe(true);
    expect(lockNumbersConflict("Écluse de l'Arsenal", "Écluse n°9 de l'Arsenal")).toBe(false);
  });
});
