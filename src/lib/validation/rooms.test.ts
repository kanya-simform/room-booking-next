import { describe, expect, it } from "vitest";
import { roomSchema } from "./rooms";

const valid = { name: " Board room ", location: "Floor 8", capacity: "12", description: "" };

describe("roomSchema", () => {
  it("trims text and converts the capacity to a number", () => {
    expect(roomSchema.parse(valid)).toMatchObject({ name: "Board room", capacity: 12 });
  });

  it.each([
    ["name", "   ", "Enter the room name"],
    ["name", "A", "The room name needs at least 2 characters"],
    ["name", "A".repeat(61), "Keep the room name to 60 characters or fewer"],
    ["location", "", "Enter the location"],
    ["capacity", "", "Enter the capacity"],
    ["capacity", "0", "Capacity must be at least 1"],
    ["capacity", "2.5", "Capacity must be a whole number"],
    ["capacity", "51", "Capacity cannot be more than 50"],
    ["capacity", "many", "Capacity must be a number"],
    ["description", "A".repeat(301), "Keep the description to 300 characters or fewer"],
  ])("reports %s of '%s'", (field, value, message) => {
    const result = roomSchema.safeParse({ ...valid, [field]: value });

    expect(result.error?.issues[0]).toMatchObject({ path: [field], message });
  });
});
