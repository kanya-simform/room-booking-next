"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Circle, Pencil, Plus, UserCheck, UserX } from "lucide-react";
import { startTransition, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { saveUser, setUserActive, type UserFormState } from "@/actions/users";
import { FormError, FormField, inputClass } from "@/components/form-field";
import { Modal } from "@/components/modal";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { useDialogAction } from "@/components/use-dialog-action";
import type { UserSummary } from "@/lib/dal/users";
import {
  createUserSchema,
  PASSWORD_RULES,
  updateUserSchema,
  type UserInput,
} from "@/lib/validation/users";

type UserFormProps = { user?: UserSummary; isSelf?: boolean; close: () => void };

function PasswordChecklist({ password }: { password: string }) {
  return (
    <ul aria-label="Password requirements" className="-mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
      {PASSWORD_RULES.map((rule) => {
        const isMet = rule.test(password);
        const Icon = isMet ? Check : Circle;

        return (
          <li
            key={rule.label}
            className={`flex items-center gap-1.5 text-xs ${isMet ? "text-foreground" : "text-muted-foreground"}`}
          >
            <Icon aria-hidden className={`size-3 ${isMet ? "text-free" : ""}`} />
            {rule.label}
            <span className="sr-only">{isMet ? "(met)" : "(not met)"}</span>
          </li>
        );
      })}
    </ul>
  );
}

function UserForm({ user, isSelf = false, close }: UserFormProps) {
  "use no memo";

  const [state, formAction, isPending] = useDialogAction(saveUser, close);
  const [dismissed, setDismissed] = useState<UserFormState>();
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.input<typeof createUserSchema>, unknown, UserInput>({
    resolver: zodResolver(user ? updateUserSchema : createUserSchema),
    defaultValues: {
      name: user?.name ?? "",
      email: user?.email ?? "",
      role: user?.role ?? "USER",
      password: "",
    },
  });

  const password = useWatch({ control, name: "password" });

  const submit = handleSubmit((values) => {
    const formData = new FormData();
    if (user) formData.set("id", user.id);
    for (const [key, value] of Object.entries(values)) {
      formData.set(key, value);
    }
    setDismissed(undefined);
    startTransition(() => formAction(formData));
  });

  return (
    <form
      method="post"
      noValidate
      onSubmit={submit}
      onChange={() => setDismissed(state)}
      className="flex flex-col gap-4"
    >
      <FormField label="Name" name="name" error={errors.name?.message}>
        {(field) => <input {...field} {...register("name")} className={inputClass} />}
      </FormField>
      <FormField label="Email" name="email" error={errors.email?.message}>
        {(field) => <input {...field} {...register("email")} className={inputClass} type="email" />}
      </FormField>
      {!isSelf && (
        <FormField label="Role" name="role" error={errors.role?.message}>
          {(field) => (
            <select {...field} {...register("role")} className={inputClass}>
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>
          )}
        </FormField>
      )}
      <FormField
        label={user ? "New password (leave blank to keep)" : "Password"}
        name="password"
        error={errors.password?.message}
      >
        {(field) => (
          <PasswordInput
            {...field}
            {...register("password")}
            className={inputClass}
            autoComplete="new-password"
          />
        )}
      </FormField>
      <PasswordChecklist password={password} />
      {user && !isSelf && (
        <p className="text-sm text-muted-foreground">
          Changing the role or password signs this person out.
        </p>
      )}
      <FormError message={dismissed === state ? undefined : state.error} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={close}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving…" : user ? "Save changes" : "Add user"}
        </Button>
      </div>
    </form>
  );
}

function DeactivateForm({ user, close }: { user: UserSummary; close: () => void }) {
  const [state, formAction, isPending] = useDialogAction(setUserActive, close);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={user.id} />
      <input type="hidden" name="active" value="false" />
      <p className="text-sm text-muted-foreground">
        They will be signed out and can&apos;t sign in again. Their upcoming bookings will be
        cancelled. Past bookings are kept.
      </p>
      <FormError message={state.error} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={close}>
          Keep user
        </Button>
        <Button type="submit" variant="destructive" disabled={isPending}>
          {isPending ? "Deactivating…" : "Deactivate user"}
        </Button>
      </div>
    </form>
  );
}

function ReactivateButton({ user }: { user: UserSummary }) {
  const [state, formAction, isPending] = useDialogAction(setUserActive);

  return (
    <form action={formAction} className="flex flex-col items-end gap-2">
      <input type="hidden" name="id" value={user.id} />
      <input type="hidden" name="active" value="true" />
      <Button type="submit" variant="outline" disabled={isPending}>
        <UserCheck />
        {isPending ? "Reactivating…" : "Reactivate"}
      </Button>
      <FormError message={state.error} />
    </form>
  );
}

export function AddUserButton() {
  return (
    <Modal
      title="Add user"
      trigger={
        <>
          <Plus />
          Add user
        </>
      }
    >
      {(close) => <UserForm close={close} />}
    </Modal>
  );
}

export function UserActions({ user, isSelf }: { user: UserSummary; isSelf: boolean }) {
  if (!user.isActive) return <ReactivateButton user={user} />;

  return (
    <div className="flex justify-end">
      <Modal
        title={`Edit ${user.name}`}
        triggerLabel={`Edit ${user.name}`}
        triggerVariant="ghost"
        trigger={<Pencil />}
      >
        {(close) => <UserForm user={user} isSelf={isSelf} close={close} />}
      </Modal>
      {!isSelf && (
        <Modal
          title={`Deactivate ${user.name}?`}
          triggerLabel={`Deactivate ${user.name}`}
          triggerVariant="ghost"
          trigger={<UserX />}
        >
          {(close) => <DeactivateForm user={user} close={close} />}
        </Modal>
      )}
    </div>
  );
}
