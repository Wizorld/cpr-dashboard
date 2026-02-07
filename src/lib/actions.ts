"use server";

import { signIn as authSignIn, signOut as authSignOut } from "@/auth";

export async function signIn(provider?: string, options?: any) {
  return await authSignIn(provider, options);
}

export async function signOut() {
  return await authSignOut();
}
