import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/lib/auth/current-user";
import { homeFor } from "@/lib/auth/routes";

async function RedirectHome(): Promise<null> {
  const user = await requireUser();
  redirect(homeFor(user.role));
}

export default function Home() {
  return (
    <Suspense fallback={<p className="p-8 text-muted-foreground">Loading…</p>}>
      <RedirectHome />
    </Suspense>
  );
}
