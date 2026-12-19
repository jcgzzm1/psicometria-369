import { describe, expect, it } from "vitest";
import { getCatalogTest } from "./psychometrics";
import { scoreTest } from "./scoring";

describe("scoreTest", () => {
  it("calcula puntajes y corrige reactivos inversos", () => {
    const test = getCatalogTest("BF_MVP_01");
    if (!test) throw new Error("Catalog test is required");

    const result = scoreTest(test, Object.fromEntries(test.items.map(item => [item.id, item.reverseScored ? 1 : 5])));

    expect(result.scorePercent).toBe(100);
    expect(result.level).toBe("alto");
    expect(result.recommendation).toBe("desarrollo");
    expect(result.dimensions).toHaveLength(5);
    expect(result.percentile).toBeNull();
  });

  it("clasifica un resultado incompleto como alerta", () => {
    const test = getCatalogTest("RN_MVP_01");
    if (!test) throw new Error("Catalog test is required");

    const result = scoreTest(test, { rn_01: 1 });

    expect(result.scorePercent).toBe(20);
    expect(result.level).toBe("bajo");
    expect(result.recommendation).toBe("alerta");
  });
});
