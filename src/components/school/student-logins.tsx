"use client";

import { useActionState } from "react";

import { Printer } from "lucide-react";

import { createStudentLogins, type LoginsState } from "@/app/teacher/student-actions";

/** Bulk-create student logins (one name per line) and print login slips. */
export function StudentLogins() {
  const [state, action, pending] = useActionState<LoginsState, FormData>(createStudentLogins, null);
  return (
    <div className="rounded-2xl border bg-card p-5">
      <h2 className="font-bold">Create student logins</h2>
      <p className="mt-1 text-sm text-muted-foreground">One student per line. Each gets a username and starter password, and joins your school licence.</p>
      <form action={action} className="mt-4 space-y-3">
        <label className="sr-only" htmlFor="names">Student names</label>
        <textarea id="names" name="names" rows={5} placeholder={"Amara Okafor\nLeo Patel\nSofia Nowak"} className="w-full rounded-xl border bg-background p-3 text-sm" />
        <button disabled={pending} className="rounded-xl bg-primary px-4 py-2.5 font-semibold text-primary-foreground disabled:opacity-60">{pending ? "Creating…" : "Create logins"}</button>
      </form>
      {state?.error && <p role="alert" className="mt-3 text-sm text-destructive">{state.error}</p>}
      {state?.created?.length ? (
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{state.created.length} login{state.created.length > 1 ? "s" : ""} created. Copy or print these now: passwords are not shown again.</p>
            <button onClick={() => window.print()} className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm"><Printer className="size-4" /> Print slips</button>
          </div>
          <table className="mt-3 w-full text-left text-sm print:text-base">
            <thead><tr className="border-b"><th className="py-2">Student</th><th>Username</th><th>Password</th></tr></thead>
            <tbody>
              {state.created.map((c) => (
                <tr key={c.username} className="border-b last:border-0"><td className="py-2">{c.name}</td><td className="font-mono">{c.username}</td><td className="font-mono">{c.password}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-muted-foreground">Students sign in at illumed.co.uk/sign-in with the username and password.</p>
        </div>
      ) : null}
      {state?.skipped?.length ? <p className="mt-3 text-sm text-muted-foreground">Not created: {state.skipped.join(", ")}</p> : null}
    </div>
  );
}
