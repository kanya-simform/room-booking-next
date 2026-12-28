import { z } from "zod";

const requiredText = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(1, `Enter the ${label}`)
    .min(min, `The ${label} needs at least ${min} characters`)
    .max(max, `Keep the ${label} to ${max} characters or fewer`);

export const roomSchema = z.object({
  name: requiredText("room name", 2, 60),
  location: requiredText("location", 2, 60),
  capacity: z
    .string()
    .trim()
    .min(1, "Enter the capacity")
    .pipe(
      z.coerce
        .number<string>("Capacity must be a number")
        .int("Capacity must be a whole number")
        .min(1, "Capacity must be at least 1")
        .max(50, "Capacity cannot be more than 50"),
    ),
  description: z.string().trim().max(300, "Keep the description to 300 characters or fewer"),
});

export const roomIdSchema = z.uuid();

export type RoomInput = z.infer<typeof roomSchema>;
