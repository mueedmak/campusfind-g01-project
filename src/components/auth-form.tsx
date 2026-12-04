"use client";
import { useActionState, useState } from "react";
import { loginAction, registerAction } from "@/app/actions";
interface AuthFormProps {
  mode: "login" | "register";
  callbackUrl?: string;
}
export function AuthForm({ mode, callbackUrl = "/dashboard" }: AuthFormProps) {
  const [state, action, pending] = useActionState(
    mode === "login" ? loginAction : registerAction,
    {},
  );
  const [show, setShow] = useState(false);
  return (
    <form action={action} className="form-card w-full">
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      {mode === "register" && (
        <label>
          Your name
          <input
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
          />
        </label>
      )}
      <label>
        Email address
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
          maxLength={254}
        />
      </label>
      <label>
        Password
        <input
          name="password"
          type={show ? "text" : "password"}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          minLength={mode === "register" ? 8 : 1}
          maxLength={72}
        />
      </label>
      <button
        className="text-button"
        type="button"
        aria-pressed={show}
        onClick={() => setShow(!show)}
      >
        {show ? "Hide password" : "Show password"}
      </button>
      {mode === "register" && (
        <p className="fine">
          Use 8–72 characters, including uppercase, lowercase, and a number.
        </p>
      )}
      {state.error && (
        <p role="alert" className="error">
          {state.error}
        </p>
      )}
      <button className="button" disabled={pending}>
        {pending
          ? "Please wait…"
          : mode === "login"
            ? "Sign in"
            : "Create account"}
      </button>
    </form>
  );
}
