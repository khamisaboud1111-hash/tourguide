"use server";

import { revalidatePath } from "next/cache";
import { authorizeStaff } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function markNotificationsRead() {
  await authorizeStaff("mark notifications read");
  const supabase = await createClient();
  const { error } = await supabase.from("notifications").update({ is_read: true }).eq("is_read", false);
  if (error) throw new Error(`Couldn't mark notifications read: ${error.message}`);
  revalidatePath("/admin/notifications");
}

export async function markNotificationRead(id: string) {
  await authorizeStaff("mark notification read");
  const supabase = await createClient();
  const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id);
  if (error) throw new Error(`Couldn't mark notification read: ${error.message}`);
  revalidatePath("/admin/notifications");
}
