import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ScheduleBoard } from "@/components/schedule-board";
import { ThemeToggle } from "@/components/theme-toggle";
import { getCurrentUser } from "@/lib/auth/current-user";
import { homeFor } from "@/lib/auth/routes";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

async function RedirectIfSignedIn() {
  const user = await getCurrentUser();
  if (user) redirect(homeFor(user.role));
  return null;
}

export default function LoginPage() {
  return (
    <main className="grid flex-1 lg:grid-cols-[1.2fr_1fr]">
      <section className="hidden flex-col justify-between gap-12 bg-ink p-12 text-white lg:flex">
        <p className="font-heading text-lg font-semibold">Meeting Rooms</p>
        <div className="flex flex-col gap-10">
          <h2 className="max-w-md text-4xl font-semibold leading-tight">
            See which rooms are free, then make one yours.
          </h2>
          <ScheduleBoard />
        </div>
        <p className="text-sm text-white/60">
          No double bookings: one room, one meeting at a time.
        </p>
      </section>

      <section className="relative flex flex-col justify-center bg-card p-8">
        <ThemeToggle className="absolute top-4 right-4" />
        <div className="mx-auto flex w-full max-w-sm flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold">Sign in</h1>
            <p className="text-muted-foreground">Use the account your admin created for you.</p>
          </div>
          <Suspense fallback={null}>
            <RedirectIfSignedIn />
          </Suspense>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
