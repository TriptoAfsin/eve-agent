"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  adminPassword,
  checkPassword,
  createSessionToken,
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
} from "@agent/lib/session";

export type SignInState = { readonly error?: string };

/**
 * Only a path on this site. Parsed, not prefix-matched: browsers drop tabs and newlines and read "\" as "/", so
 * "/\t/evil.example" would pass a prefix check and still leave the site.
 */
function safeNext(value: FormDataEntryValue | null): string {
  if (typeof value !== "string" || !value.startsWith("/") || /[\x00-\x1f\\]/.test(value)) return "/";
  const url = new URL(value, "http://local.invalid");
  if (url.origin !== "http://local.invalid" || url.pathname === "/sign-out") return "/";
  return url.pathname + url.search;
}

export async function signIn(_state: SignInState, form: FormData): Promise<SignInState> {
  if (adminPassword() === undefined) {
    return { error: "ADMIN_PASSWORD isn't set on the server. Set it in Variables, then redeploy." };
  }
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
