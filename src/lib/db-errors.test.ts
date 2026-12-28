import { describe, expect, it } from "vitest";
import { isMeetingOverlapError } from "./db-errors";

const message = 'conflicting key value violates exclusion constraint "meetings_no_overlap"';

describe("isMeetingOverlapError", () => {
  it("finds the constraint in an error message", () => {
    expect(isMeetingOverlapError(new Error(message))).toBe(true);
  });

  it("finds the constraint nested inside metadata and causes", () => {
    const error = { meta: { driverAdapterError: new Error("db", { cause: { message } }) } };
    expect(isMeetingOverlapError(error)).toBe(true);
  });

  it.each([new Error("connection refused"), null, undefined, {}])(
    "ignores unrelated error %s",
    (error) => {
      expect(isMeetingOverlapError(error)).toBe(false);
    },
  );
});
