import { describe, expect, it } from "vitest";

import { getStats } from "@/lib/reports";

describe("getStats", () => {
  it("counts total, resolved and pending (submitted + under review)", () => {
    const stats = getStats([
      { status: "submitted" },
      { status: "submitted" },
      { status: "under_review" },
      { status: "resolved" },
    ]);

    expect(stats.total).toBe(4);
    expect(stats.resolved).toBe(1);
    expect(stats.pending).toBe(3);
  });
});
