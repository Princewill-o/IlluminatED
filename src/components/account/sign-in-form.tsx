"use client";

import { useActionState, useState } from "react";

import { Eye, EyeOff } from "lucide-react";

import { AppleButton } from "./apple-button";
import { Status, Submit } from "./forms-common";
import { GoogleButton } from "./google-button";

import { fieldCls, labelCls } from "@/components/kit";
import {
  resendConfirmation,
  sendPasswordReset,
  sendSignInLink,
  signInWithPassword,
  signUpWithPassword,
} from "@/lib/account/actions";
import { cn } from "@/lib/utils";

type Mode = "sign-in" | "sign-up" | "link" | "reset";

/** Sends the confirmation email again, for people whose first one never arrived. */
function ResendConfirmation({ email, next }: { email: string; next: string }) {
  const [state, action] = useActionState(resendConfirmation, null);
  return (
    <form action={action} className="mt-4 flex flex-wrap items-center gap-3">
      <input type="hidden" name="email" value={email} />
      <input type="hidden" name="next" value={next} />
      <Submit pendingLabel="Sending…">Send a new confirmation link</Submit>
      <Status state={state} />
    </form>
  );
}

function CheckEmail({ message, next, resend }: { message?: string; next: string; resend?: string }) {
  return (
    <div className="border-l-primary border-l-2 py-1 pl-5" role="status">
      <p className="font-semibold">Check your email</p>
      <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
        {message}
      </p>
      <p className="text-muted-foreground mt-3 text-sm">
        Nothing arrived after a few minutes? Check your spam folder, then{" "}
        <a
          href={`/sign-in?next=${encodeURIComponent(next)}`}
          className="text-primary underline underline-offset-4"
        >
          try again
        </a>
        .
      </p>
      {resend && <ResendConfirmation email={resend} next={next} />}
    </div>
  );
}

function PasswordField({ newPassword }: { newPassword: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor="password" className={labelCls}>
        Password
      </label>
      <div className="relative">
        <input
          id="password"
          name="password"
          type={show ? "text" : "password"}
          required
          minLength={newPassword ? 8 : undefined}
          maxLength={72}
          autoComplete={newPassword ? "new-password" : "current-password"}
          className={cn(fieldCls, "h-11 pr-11 text-base sm:text-sm")}
          aria-describedby={newPassword ? "password-help" : undefined}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="text-muted-foreground hover:text-foreground absolute inset-y-0 right-0 flex w-11 items-center justify-center"
          aria-label={show ? "Hide password" : "Show password"}
        >
          {show ? (
            <EyeOff className="size-4" aria-hidden />
          ) : (
            <Eye className="size-4" aria-hidden />
          )}
        </button>
      </div>
      {newPassword && (
        <p id="password-help" className="text-muted-foreground mt-1.5 text-xs">
          At least 8 characters.
        </p>
      )}
    </div>
  );
}

function EmailField({ allowUsername = false, value }: { allowUsername?: boolean; value?: string }) {
  return (
    <div>
      <label htmlFor="email" className={labelCls}>
        {allowUsername ? "Email address or school username" : "Email address"}
      </label>
      <input
        id="email"
        name="email"
        type={allowUsername ? "text" : "email"}
        required
        defaultValue={value}
        autoComplete={allowUsername ? "username" : "email"}
        autoCapitalize="none"
        spellCheck={false}
        maxLength={200}
        className={cn(fieldCls, "h-11 text-base sm:text-sm")}
      />
    </div>
  );
}

function PasswordForm({
  mode,
  next,
  onMode,
}: {
  mode: "sign-in" | "sign-up";
  next: string;
  onMode: (mode: Mode) => void;
}) {
  const [state, action] = useActionState(
    mode === "sign-in" ? signInWithPassword : signUpWithPassword,
    null,
  );
  if (state?.ok) return <CheckEmail message={state.message} next={next} resend={state.help === "resend" ? state.email : undefined} />;
  return (
    <>
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <EmailField allowUsername={mode === "sign-in"} value={state?.email} />
      <PasswordField newPassword={mode === "sign-up"} />
      <Submit
        pendingLabel={mode === "sign-in" ? "Signing in…" : "Creating your account…"}
      >
        {mode === "sign-in" ? "Sign in" : "Create free account"}
      </Submit>
      <Status state={state} />
    </form>
    {state?.help === "resend" && state.email && <ResendConfirmation email={state.email} next={next} />}
    {(state?.help === "reset" || state?.help === "sign-in") && (
      <button type="button" onClick={() => onMode(state.help === "reset" ? "reset" : "sign-in")} className="text-primary mt-3 text-sm font-semibold underline underline-offset-4">
        {state.help === "reset" ? "Reset your password" : "Go to sign in"}
      </button>
    )}
    </>
  );
}

function LinkForm({ next }: { next: string }) {
  const [state, action] = useActionState(sendSignInLink, null);
  if (state?.ok) return <CheckEmail message={state.message} next={next} />;
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="next" value={next} />
      <EmailField value={state?.email} />
      <p className="text-muted-foreground -mt-2 text-xs">
        We'll email you a one-time link instead of using a password.
      </p>
      <Submit pendingLabel="Sending…">Email me a sign-in link</Submit>
      <Status state={state} />
    </form>
  );
}

function ResetForm({ next }: { next: string }) {
  const [state, action] = useActionState(sendPasswordReset, null);
  if (state?.ok) return <CheckEmail message={state.message} next={next} />;
  return (
    <form action={action} className="space-y-5">
      <div>
        <h2 className="font-semibold">Reset your password</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Enter the email you signed up with. We'll send you a link to choose a
          new password.
        </p>
      </div>
      <EmailField value={state?.email} />
      <Submit pendingLabel="Sending…">Email me a reset link</Submit>
      <Status state={state} />
    </form>
  );
}

export function SignInForm({
  next,
  disabled,
  google = false,
  apple = false,
  initialMode = "sign-in",
}: {
  next: string;
  disabled?: boolean;
  /** Show Google only when it is switched on in Supabase. */
  google?: boolean;
  /** Only in the iPhone app, once Apple is switched on in Supabase. */
  apple?: boolean;
  initialMode?: Mode;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  return (
    <fieldset disabled={disabled} className="min-w-0">
      {(google || apple) && (mode === "sign-in" || mode === "sign-up") && (
        <>
          {apple && <AppleButton next={next} label={mode === "sign-up" ? "Sign up with Apple" : "Continue with Apple"} />}
          {google && <GoogleButton next={next} label={mode === "sign-up" ? "Sign up with Google" : "Continue with Google"} />}
          <div className="text-muted-foreground my-5 flex items-center gap-3 text-xs uppercase tracking-widest" aria-hidden>
            <span className="bg-border h-px flex-1" /> or <span className="bg-border h-px flex-1" />
          </div>
        </>
      )}
      {(mode === "sign-in" || mode === "sign-up") && (
        <div
          role="tablist"
          aria-label="Sign in or create an account"
          className="bg-muted mb-6 grid grid-cols-2 gap-1 rounded-lg p-1"
        >
          {(
            [
              ["sign-in", "Sign in"],
              ["sign-up", "Create account"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={mode === id}
              onClick={() => setMode(id)}
              className={cn(
                "h-9 rounded-md text-sm font-medium transition-colors",
                mode === id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {mode === "link" ? (
        <LinkForm next={next} />
      ) : mode === "reset" ? (
        <ResetForm next={next} />
      ) : (
        <PasswordForm key={mode} mode={mode} next={next} onMode={setMode} />
      )}

      <p className="text-muted-foreground mt-6 border-t pt-5 text-sm">
        {mode === "link" || mode === "reset" ? (
          <button
            type="button"
            onClick={() => setMode("sign-in")}
            className="text-primary underline underline-offset-4"
          >
            {mode === "reset" ? "Back to sign in" : "Use a password instead"}
          </button>
        ) : (
          <span className="flex flex-col gap-2">
            <span>
              <button
                type="button"
                onClick={() => setMode("reset")}
                className="text-primary underline underline-offset-4"
              >
                Forgot your password?
              </button>
            </span>
            <span>
              Prefer no password?{" "}
              <button
                type="button"
                onClick={() => setMode("link")}
                className="text-primary underline underline-offset-4"
              >
                Email me a sign-in link
              </button>
            </span>
          </span>
        )}
      </p>
    </fieldset>
  );
}
