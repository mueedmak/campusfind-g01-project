"use client";
import { useActionState, type ReactNode } from "react";
import type { ActionState } from "@/app/actions";
interface ActionFormProps {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  children: ReactNode;
  label: string;
  danger?: boolean;
  compact?: boolean;
}
export function ActionForm({
  action,
  children,
  label,
  danger = false,
  compact = false,
}: ActionFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form
      action={formAction}
      className={compact ? "action-form" : "form-card w-full"}
      onSubmit={
        danger
          ? (e) => {
              if (
                !confirm(
                  "Delete this report and its associated claims? This cannot be undone.",
                )
              )
                e.preventDefault();
            }
          : undefined
      }
    >
      {children}
      {state.error && (
        <p role="alert" className="error">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="notice">
          {state.success}
        </p>
      )}
      <button
        className={danger ? "button danger" : "button"}
        disabled={pending}
      >
        {pending ? "Saving…" : label}
      </button>
    </form>
  );
}
