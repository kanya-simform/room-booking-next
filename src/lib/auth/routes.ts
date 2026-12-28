import type { Route } from "next";
import type { Role } from "@/generated/prisma/client";

export const homeFor = (role: Role): Route => (role === "ADMIN" ? "/admin/rooms" : "/rooms");
