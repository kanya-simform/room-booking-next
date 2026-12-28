import { describe, expect, it } from "vitest";
import { addDays, dateIn, formatTime, toInstant } from "./time";

describe("office time zone helpers", () => {
  it("converts an office date and time to an instant", () => {
    expect(toInstant("2030-01-15", "10:00", "Asia/Kolkata").toISOString()).toBe(
      "2030-01-15T04:30:00.000Z",
    );
  });

  it("follows daylight saving time", () => {
    expect(toInstant("2030-01-15", "10:00", "Europe/London").getUTCHours()).toBe(10);
    expect(toInstant("2030-07-15", "10:00", "Europe/London").getUTCHours()).toBe(9);
  });

  it("reads the date and time back in the office zone", () => {
    const instant = new Date("2030-01-15T20:00:00Z");

    expect(dateIn("Asia/Kolkata", instant)).toBe("2030-01-16");
    expect(formatTime(instant, "Asia/Kolkata")).toBe("01:30");
  });

  it("moves across month and year boundaries", () => {
    expect(addDays("2030-12-31", 1)).toBe("2031-01-01");
    expect(addDays("2030-03-01", -1)).toBe("2030-02-28");
  });
});
