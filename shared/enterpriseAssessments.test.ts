import { describe, expect, it } from "vitest";
import { BATTERY_CATALOG, ENTERPRISE_TESTS } from "./enterpriseAssessments";
import { TEST_CATALOG, getCatalogTest } from "./psychometrics";
import { scoreTest } from "./scoring";

describe("catálogo empresarial", () => {
  it("mantiene códigos únicos, dimensiones válidas y reactivos suficientes", () => {
    expect(new Set(TEST_CATALOG.map(test => test.code)).size).toBe(TEST_CATALOG.length);
    for (const test of ENTERPRISE_TESTS) {
      const dimensions = new Set(test.dimensions.map(dimension => dimension.id));
      expect(test.items.length).toBeGreaterThanOrEqual(12);
      expect(test.items.every(item => dimensions.has(item.dimensionId))).toBe(true);
      expect(test.scoringConfig.evidenceStatus).toBe("pilot");
    }
    expect(getCatalogTest("BF_MVP_01")?.items).toHaveLength(30);
  });

  it("define baterías sólo con instrumentos existentes y acordes a su audiencia", () => {
    for (const battery of BATTERY_CATALOG) {
      expect(battery.testCodes.length).toBeGreaterThanOrEqual(4);
      for (const code of battery.testCodes) {
        const test = getCatalogTest(code);
        expect(test).toBeDefined();
        expect(test?.audience === "todos" || test?.audience === battery.audience).toBe(true);
      }
    }
  });

  it("califica al máximo los reactivos de desempeño con la clave configurada", () => {
    const test = getCatalogTest("RL_PILOT_01");
    if (!test) throw new Error("El instrumento lógico debe existir.");
    const answers = Object.fromEntries(test.items.map(item => [item.id, Math.max(...item.options.map(option => option.value))]));
    const result = scoreTest(test, answers);
    expect(result.scorePercent).toBe(100);
    expect(result.level).toBe("alto");
  });
});
