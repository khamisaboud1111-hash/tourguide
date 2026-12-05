import Link from "next/link";
import { Bell, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { markNotificationRead, markNotificationsRead } from "@/app/actions/notifications";
import { getLang, tServer } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const supabase = await createClient();
  const lang = getLang();
  const { data: notifications } = await supabase
    .from("notifications")
    .select("id, title, message, is_read, created_at, priority, entity_type, entity_id")
    .order("created_at", { ascending: false })
    .limit(50);
  const unread = notifications?.filter((n) => !n.is_read).length ?? 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-2xl font-semibold">{tServer("adminNotificationsTitle", lang)}</h1>
        {unread > 0 && (
          <form action={markNotificationsRead}>
            <button type="submit" className="text-sm text-clove-600 hover:underline inline-flex items-center gap-1">
              <Check size={14} /> {tServer("adminNotificationsMarkAllRead", lang)}
            </button>
          </form>
        )}
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden">
        <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2 text-sm text-stone-500">
            <Bell size={16} className="text-stone-400" />
            <span>{tServer("adminNotificationsUnread", lang).replace("{count}", String(unread))}</span>
          </div>
        </div>
        <div className="divide-y divide-stone-100">
          {!notifications?.length && (
            <p className="p-5 text-sm text-stone-500">No notifications yet.</p>
          )}
          {notifications?.map((n) => (
            <div key={n.id} className={`p-4 hover:bg-stone-50 flex items-start gap-3 ${!n.is_read ? "bg-clove-50/40" : ""}`}>
              <div className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${!n.is_read ? "bg-clove-100 text-clove-600" : "bg-stone-100 text-stone-400"}`}>
                <Bell size={16} />
              </div>
              <Link
                href={n.entity_type === "booking" && n.entity_id ? `/admin/bookings?booking=${n.entity_id}` : "/admin/bookings"}
                className="flex-1 min-w-0"
              >
                <div className="flex items-center gap-2">
                  <p className={`text-sm ${!n.is_read ? "font-medium" : ""} text-stone-800`}>{n.title}</p>
                  {!n.is_read && <span className="h-2 w-2 rounded-full bg-clove-500 flex-shrink-0" />}
                </div>
                <p className="text-sm text-stone-600 mt-0.5">{n.message}</p>
                <p className="text-xs text-stone-400 mt-1">
                  {n.created_at ? new Date(n.created_at).toLocaleString(lang === "sw" ? "sw-TZ" : "en-GB", { dateStyle: "medium", timeStyle: "short" }) : ""}
                </p>
              </Link>
              {!n.is_read && (
                <form action={markNotificationRead.bind(null, n.id)}>
                  <button type="submit" className="text-stone-300 hover:text-stone-500 transition-colors flex-shrink-0" aria-label={tServer("adminNotificationsArchiveAria", lang)}>
                    <Check size={16} />
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
