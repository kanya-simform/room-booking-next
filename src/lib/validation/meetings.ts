import { z } from "zod";

const MIN_MINUTES = 15;
const MAX_MINUTES = 8 * 60;

const toMinutes = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const time = (message: string) => z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, message);

export const dateSchema = z.iso.date("Choose a date");

export const bookingSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Enter a meeting title")
      .min(2, "The title needs at least 2 characters")
      .max(100, "Keep the title to 100 characters or fewer"),
    description: z.string().trim().max(300, "Keep the notes to 300 characters or fewer"),
    date: dateSchema,
    startTime: time("Enter a start time"),
    endTime: time("Enter an end time"),
  })
  .superRefine(({ startTime, endTime }, context) => {
    const duration = toMinutes(endTime) - toMinutes(startTime);
    const message =
      duration <= 0
        ? "End time must be after the start time"
        : duration < MIN_MINUTES
          ? "A meeting must be at least 15 minutes"
          : duration > MAX_MINUTES
            ? "A meeting cannot be longer than 8 hours"
            : null;

    if (message) context.addIssue({ code: "custom", path: ["endTime"], message });
  });

export type BookingInput = z.infer<typeof bookingSchema>;
