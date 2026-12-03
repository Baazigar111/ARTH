"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Icon } from "@/components/Icon";

const navItems = [
  { label: "Overview", href: "/dashboard", icon: "dashboard" },
  { label: "Projects", href: "/projects", icon: "projects" },
  { label: "Issues & Tasks", href: "/tasks", icon: "tasks" },
];

export const Navbar = () => {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="h-14 border-b border-zinc-200 bg-white sticky top-0 z-30">
      <div className="h-full px-4 md:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-1.5 -ml-1.5 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md"
            aria-label="Toggle navigation"
          >
            <Icon name={mobileOpen ? "close" : "menu"} className="w-5 h-5" />
          </button>

          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="w-6 h-6 rounded bg-zinc-900 flex items-center justify-center text-white text-xs font-semibold tracking-tight">
              A
            </span>
            <span className="font-semibold text-sm text-zinc-900 tracking-tight">ARTH</span>
            <span className="hidden sm:inline-block text-xs text-zinc-400 font-normal">/ Workspace</span>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <>
              <div className="flex items-center gap-2.5 pr-1">
                <div className="w-7 h-7 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700 flex items-center justify-center font-medium text-xs">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-medium text-zinc-900 leading-none">{user.name}</p>
                  <p className="text-[11px] text-zinc-500 mt-0.5 leading-none">{user.email}</p>
                </div>
              </div>
              <div className="h-4 w-px bg-zinc-200 hidden sm:block" />
              <button
                onClick={() => logout()}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors"
                title="Sign out"
              >
                <Icon name="logout" className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-b border-zinc-200 bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium ${
                  isActive
                    ? "bg-zinc-100 text-zinc-900"
                    : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                }`}
              >
                <Icon name={item.icon} className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
};

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <aside className="w-56 border-r border-zinc-200 bg-zinc-50/70 flex-col justify-between hidden md:flex shrink-0">
      <div className="p-3 space-y-1">
        <p className="px-2.5 pt-1 pb-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
          Navigation
        </p>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
                isActive
                  ? "bg-white text-zinc-900 border border-zinc-200 shadow-sm"
                  : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-900 border border-transparent"
              }`}
            >
              <Icon name={item.icon} className={`w-4 h-4 ${isActive ? "text-zinc-900" : "text-zinc-400"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      <div className="p-3 border-t border-zinc-200">
        <Link
          href="/projects?new=true"
          className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-md text-xs font-medium transition-colors"
        >
          <Icon name="plus" className="w-3.5 h-3.5" />
          <span>New Project</span>
        </Link>
      </div>
    </aside>
  );
};
