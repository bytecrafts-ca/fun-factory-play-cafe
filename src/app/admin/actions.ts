"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  adminSessionToken,
  checkAdminPassword,
  isValidAdminSession,
} from "@/lib/admin-auth";
import { buildHoursFromForm } from "@/lib/hours-admin";
import { readHoursFile, writeHoursFile } from "@/lib/github-hours";
import { getTorontoCalendarDate } from "@/lib/site";

function adminError(message: string): never {
  redirect(`/admin?error=${encodeURIComponent(message)}`);
}

export async function loginAdmin(formData: FormData) {
  const password = formData.get("password");
  if (typeof password !== "string" || !checkAdminPassword(password)) {
    // Slow down guessing a little.
    await new Promise((resolve) => setTimeout(resolve, 800));
    adminError("Wrong password.");
  }

  const token = adminSessionToken();
  if (!token) adminError("Admin is not set up yet.");

  const jar = await cookies();
  jar.set(ADMIN_COOKIE, token, adminCookieOptions);
  redirect("/admin");
}

export async function logoutAdmin() {
  const jar = await cookies();
  jar.delete({ name: ADMIN_COOKIE, path: adminCookieOptions.path });
  redirect("/admin");
}

export async function saveHours(formData: FormData) {
  const jar = await cookies();
  if (!isValidAdminSession(jar.get(ADMIN_COOKIE)?.value)) {
    adminError("Please sign in again.");
  }

  let current: Awaited<ReturnType<typeof readHoursFile>>;
  try {
    current = await readHoursFile();
  } catch {
    adminError("Could not reach GitHub. Try again in a minute.");
  }

  const today = getTorontoCalendarDate();
  const result = buildHoursFromForm(formData, current.data, today);
  if (!result.ok) adminError(result.error);

  try {
    await writeHoursFile(
      result.data,
      current.sha,
      `Update hours from admin (${today})`,
    );
  } catch {
    adminError("Could not save to the website. Try again in a minute.");
  }

  redirect("/admin?saved=1");
}
