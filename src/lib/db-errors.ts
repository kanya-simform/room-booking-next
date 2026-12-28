const OVERLAP_CONSTRAINT = "meetings_no_overlap";

export function isMeetingOverlapError(error: unknown): boolean {
  const seen = new Set<object>();

  function mentionsConstraint(value: unknown): boolean {
    if (typeof value === "string") return value.includes(OVERLAP_CONSTRAINT);
    if (typeof value !== "object" || value === null || seen.has(value)) return false;
    seen.add(value);

    const { message, cause } = value as { message?: unknown; cause?: unknown };
    return [message, cause, ...Object.values(value)].some(mentionsConstraint);
  }

  return mentionsConstraint(error);
}
