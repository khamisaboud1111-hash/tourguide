"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, MapPin, Inbox, LogOut, ExternalLink, CalendarDays,
  Star, BookOpen, Settings, Image, Bell, CalendarRange, PlusCircle, FolderTree, DollarSign,
  Lock, Share2, FileText, MessageSquare, BarChart3,
  LayoutGrid, Menu, X,
} from "lucide-react";
import { signOut } from "@/app/actions/auth";
import { business } from "@/lib/constants";
import ThemeToggle from "@/components/ThemeToggle";
import BookingNotifier from "@/components/admin/BookingNotifier";
import { useLang } from "@/lib/i18n/context";
import { createClient } from "@/lib/supabase/client";

type NavItem = { href: string; labelKey: string; icon: React.ComponentType<{ size?: number | string; className?: string }> };
type NavGroup = { titleKey: string; items: NavItem[]; collapsible?: boolean };

const navGroups: NavGroup[] = [
  {
    titleKey: "adminGroupMain",
    items: [
      { href: "/admin", labelKey: "adminNavOverview", icon: LayoutDashboard },
      { href: "/admin/notifications", labelKey: "adminNavNotifications", icon: Bell },
    ],
  },
  {
    titleKey: "adminGroupContent",
    items: [
      { href: "/admin/tours", labelKey: "adminNavTours", icon: MapPin },
      { href: "/admin/tours/categories", labelKey: "adminNavCategories", icon: FolderTree },
      { href: "/admin/tours/pricing", labelKey: "adminNavPricing", icon: DollarSign },
      { href: "/admin/availability", labelKey: "adminNavAvailability", icon: CalendarDays },
      { href: "/admin/reviews", labelKey: "adminNavReviews", icon: Star },
      { href: "/admin/journal", labelKey: "adminNavJournal", icon: BookOpen },
      { href: "/admin/media", labelKey: "adminNavMedia", icon: Image },
    ],
  },
  {
    titleKey: "adminGroupGeneralSettings",
    items: [
      { href: "/admin/settings", labelKey: "adminNavGeneral", icon: Settings },
      { href: "/admin/settings/security", labelKey: "adminNavSecurity", icon: Lock },
      { href: "/admin/bookings", labelKey: "adminNavBookings", icon: Inbox },
      { href: "/admin/bookings/calendar", labelKey: "adminNavCalendar", icon: CalendarRange },
      { href: "/admin/bookings/new", labelKey: "adminNavNewBooking", icon: PlusCircle },
      { href: "/admin/settings/social", labelKey: "adminNavSocial", icon: Share2 },
      { href: "/admin/website/footer", labelKey: "adminNavFooter", icon: BarChart3 },
    ],
  },
  {
    titleKey: "adminGroupWebsite",
    items: [
      { href: "/admin/website/homepage", labelKey: "adminNavHomepage", icon: LayoutGrid },
      { href: "/admin/website/about", labelKey: "adminNavAbout", icon: FileText },
      { href: "/admin/website/contact", labelKey: "adminNavContact", icon: MessageSquare },
    ],
  },
];

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const { lang, setLang, t } = useLang();
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const title = t("adminTitle").replace("{name}", business.name);
  const enActive = lang === "en";
  const swActive = lang === "sw";
  const closeDrawer = () => setDrawerOpen(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    const load = async () => {
      const { count } = await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("is_read", false);
      setUnreadCount(count ?? 0);
    };
    void load();
    const interval = setInterval(load, 8000);
    const channel = supabase
      .channel("admin-sidebar-notifications")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications" }, () => void load())
      .subscribe();
    return () => {
      clearInterval(interval);
      void supabase.removeChannel(channel);
    };
  }, []);

  const isActive = (href: string) => pathname === href || (href !== "/admin" && pathname.startsWith(href + "/"));

  return (
    <div className="min-h-screen bg-stone-100">
      <BookingNotifier />
      {drawerOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={closeDrawer}
          className="fixed inset-0 z-[45] bg-stone-950/40 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl transition-transform duration-300 ease-out lg:hidden ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
        aria-hidden={!drawerOpen}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-white/10 bg-indigo-800 text-stone-100 shrink-0">
          <span className="font-display font-semibold truncate">{business.name}</span>
          <button onClick={closeDrawer} className="p-2 rounded-lg text-stone-200 hover:text-white hover:bg-white/10" aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav
          onClick={closeDrawer}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-4 px-4"
          aria-label="Admin navigation"
        >
          {navGroups.map((group) => {
            const groupIsActive = isActive(group.items[0]?.href);
            return (
              <div key={group.titleKey} className="mb-4">
                <p className="text-[11px] uppercase tracking-widest text-stone-400 font-semibold mb-2">
                  {t(group.titleKey)}
                </p>
                <div className="space-y-1">
                  {group.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors ${
                        isActive(item.href) ? "bg-indigo-50 text-indigo-700 font-medium" : "text-stone-700 hover:bg-stone-100"
                      }`}
                    >
                      <item.icon size={16} /> <span className="flex-1">{t(item.labelKey)}</span>
                      {item.href === "/admin/notifications" && unreadCount > 0 && (
                        <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-clove-600 px-1.5 text-[10px] font-bold text-white">
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
                {/* Quick action "+" button */}
                {group.collapsible && (
                  <div className="mt-2 pt-2 border-t border-stone-200">
                    <Link
                      href="/admin/tours/new"
                      className="flex items-center gap-2 px-3 py-1.5 text-sm text-stone-500 hover:text-indigo-600 transition-colors"
                      title="Add new">
                      <PlusCircle size={14} /> {t("adminAddNew")}
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
        <div className="p-4 border-t border-stone-200 shrink-0">
          <form action={signOut}>
            <button
              onClick={closeDrawer}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 text-stone-600 px-3 py-2 text-sm font-medium"
            >
              <LogOut size={14} /> {t("adminSignOut")}
            </button>
          </form>
        </div>
      </aside>
      <header className="bg-indigo-800 text-stone-100">
        <div className="container-page flex items-center justify-between h-16">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-stone-200 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
            <span className="font-display font-semibold">{title}</span>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="hidden sm:flex items-center gap-1 rounded-full border border-white/20 bg-white/10 p-0.5">
              <button
                onClick={() => setLang("en")}
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${
                  enActive ? "bg-white text-indigo-800" : "text-stone-300 hover:text-white"
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang("sw")}
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${
                  swActive ? "bg-white text-indigo-800" : "text-stone-300 hover:text-white"
                }`}
              >
                SW
              </button>
            </div>
            <ThemeToggle />
            <Link
              href="/"
              target="_blank"
              className="hidden xl:inline-flex items-center gap-1.5 text-stone-300 hover:text-stone-50"
            >
              {t("adminViewSite")} <ExternalLink size={14} />
            </Link>
            <form action={signOut}>
              <button className="inline-flex items-center gap-1.5 text-stone-300 hover:text-stone-50">
                <LogOut size={14} /> {t("adminSignOut")}
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="container-page flex gap-6 py-6 items-start">
        <main className="flex-1 min-w-0">
          {/* Mobile language switch */}
          <div className="lg:hidden flex items-center gap-1 rounded-full border border-stone-200 bg-white p-0.5 w-fit mb-4">
            <button
              onClick={() => setLang("en")}
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${
                enActive ? "bg-indigo-700 text-white" : "text-stone-600"
              }`}
            >
              EN
            </button>
            <button
              onClick={() => setLang("sw")}
              className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition-colors ${
                swActive ? "bg-indigo-700 text-white" : "text-stone-600"
              }`}
            >
              SW
            </button>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}