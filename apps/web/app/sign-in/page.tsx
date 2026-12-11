import type { Metadata } from "next";
import { AGENT_NAME } from "@/lib/agent-name";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: `Sign in · ${AGENT_NAME}` };

export default async function SignInPage({
  searchParams,
}: {
  readonly searchParams: Promise<{ readonly next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 text-foreground">
      <div className="flex w-full max-w-sm flex-col gap-6 rounded-xl border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex flex-col gap-2">
          <h1 className="font-medium text-2xl tracking-tight">{AGENT_NAME}</h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Sign in with the admin password. On Railway it is in your service, under{" "}
            <span className="text-foreground">Variables</span>, as{" "}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8125rem] text-foreground">ADMIN_PASSWORD</code>.
          </p>
        </div>
        <SignInForm next={typeof next === "string" ? next : undefined} />
      </div>
    </main>
  );
}
