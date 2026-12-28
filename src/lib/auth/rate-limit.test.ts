import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";

describe("createRateLimiter", () => {
  it("blocks after the limit and recovers when the window ends", () => {
    const limiter = createRateLimiter(2, 1000);

    expect(limiter.consume("a", 0)).toBe(true);
    expect(limiter.consume("a", 1)).toBe(true);
    expect(limiter.consume("a", 2)).toBe(false);
    expect(limiter.consume("b", 2)).toBe(true);
    expect(limiter.consume("a", 1000)).toBe(true);
  });

  it("forgets a key on reset", () => {
    const limiter = createRateLimiter(1, 1000);
    limiter.consume("a", 0);
    limiter.reset("a");

    expect(limiter.consume("a", 1)).toBe(true);
  });
});
