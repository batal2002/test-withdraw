"use server";

import { signOut } from "@/auth/auth";

export async function signOutFunc() {
    await signOut();
}
