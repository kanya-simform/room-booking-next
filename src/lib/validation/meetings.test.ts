import { describe, expect, it } from "vitest";
import { bookingSchema } from "./meetings";

const valid = {
  title: "Sprint planning",
  description: "",
  date: "2030-01-15",
  startTime: "10:00",
  endTime: "11:00",
};

describe("bookingSchema", () => {
  it.each([
    ["10:00", "10:15"],
    ["09:00", "17:00"],
  ])("accepts %s to %s", (startTime, endTime) => {
    expect(bookingSchema.safeParse({ ...valid, startTime, endTime }).success).toBe(true);
  });

  it.each([
    ["10:00", "10:00", "End time must be after the start time"],
    ["11:00", "10:00", "End time must be after the start time"],
    ["10:00", "10:14", "A meeting must be at least 15 minutes"],
    ["09:00", "17:01", "A meeting cannot be longer than 8 hours"],
  ])("rejects %s to %s", (startTime, endTime, message) => {
    const result = bookingSchema.safeParse({ ...valid, startTime, endTime });

    expect(result.error?.issues[0]).toMatchObject({ path: ["endTime"], message });
  });

  it.each([
    ["title", ""],
    ["date", "2030-02-30"],
    ["startTime", "25:00"],
  ])("rejects %s of '%s'", (field, value) => {
    const result = bookingSchema.safeParse({ ...valid, [field]: value });

    expect(result.error?.issues[0].path).toEqual([field]);
  });
});
