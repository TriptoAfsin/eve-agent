"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkPassword, createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@agent/lib/session";

export type SignInState = { readonly error?: string };

/** Only a path on this site: never "//host" or "https://...", which would send the visitor elsewhere. */
function safeNext(value: FormDataEntryValue | null): string {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")
    ? value
    : "/";
}

export async function signIn(_state: SignInState, form: FormData): Promise<SignInState> {
  const password = form.get("password");
  if (typeof password !== "string" || password.length === 0) return { error: "Enter the password." };
  if (!(await checkPassword(password))) return { error: "That password is wrong." };
  const token = await createSessionToken();
  if (token === undefined) return { error: "ADMIN_PASSWORD isn't set on the server." };
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  redirect(safeNext(form.get("next")));
}
