"use client";

import { useActionState } from "react";

type State = { ok?: boolean; error?: string };

export function useDialogAction(
  action: (state: State, formData: FormData) => Promise<State>,
  onDone?: () => void,
) {
  return useActionState(async (state: State, formData: FormData) => {
    const result = await action(state, formData);
    if (result.ok) onDone?.();
    return result;
  }, {} as State);
}
