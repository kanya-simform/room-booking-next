"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert } from "lucide-react";
import { startTransition, useActionState, useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { login, type LoginState } from "@/actions/auth";
import { FormField } from "@/components/form-field";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { loginSchema } from "@/lib/validation/auth";

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive";

const initialState: LoginState = {};

export function LoginForm() {
  "use no memo";

  const [state, formAction, isPending] = useActionState(login, initialState);
  const [dismissed, setDismissed] = useState<LoginState>();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof loginSchema>, unknown, z.output<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const formError = dismissed === state ? undefined : state.error;

  const submit = handleSubmit(({ email, password }) => {
    const formData = new FormData();
    formData.set("email", email);
    formData.set("password", password);
    setDismissed(undefined);
    startTransition(() => formAction(formData));
  });

  return (
    <form
      method="post"
      noValidate
      onSubmit={submit}
      onChange={() => setDismissed(state)}
      className="flex flex-col gap-5"
    >
      <FormField label="Email" name="email" error={errors.email?.message}>
        {(field) => (
          <input
            {...field}
            {...register("email")}
            className={inputClass}
            type="email"
            autoComplete="username"
          />
        )}
      </FormField>
      <FormField label="Password" name="password" error={errors.password?.message}>
        {(field) => (
          <PasswordInput
            {...field}
            {...register("password")}
            className={inputClass}
            autoComplete="current-password"
          />
        )}
      </FormField>
      {formError && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          <CircleAlert className="size-4 shrink-0" />
          {formError}
        </p>
      )}
      <Button type="submit" className="h-11 text-base" disabled={isPending}>
        {isPending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
