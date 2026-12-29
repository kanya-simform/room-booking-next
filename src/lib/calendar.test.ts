import { describe, expect, it } from "vitest";
import { calendarRange } from "./calendar";

describe("calendarRange", () => {
  it("covers the whole month grid", () => {
    expect(calendarRange("2027-01-31", "month")).toEqual({
      from: "2026-12-25",
      to: "2027-02-15",
    });
  });

  it("covers the week around a date", () => {
    expect(calendarRange("2027-03-10", "week")).toEqual({
      from: "2027-03-03",
      to: "2027-03-18",
    });
  });
});
