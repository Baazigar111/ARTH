"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Icon } from "@/components/Icon";

export const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="h-16 border-b border-gray-200 bg-white sticky top-0 z-30 px-6 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">
          A
        </div>
        <span className="font-semibold text-lg text-gray-900 tracking-tight">ARTH Platform</span>
      </div>

      <div className="flex items-center space-x-4">
        {user && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-medium text-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-gray-900 leading-none">{user.name}</p>
              <p className="text-xs text-gray-500 mt-1">{user.email}</p>
            </div>
            <button
              onClick={() => logout()}
              className="ml-4 p-2 text-gray-500 hover:text-red-600 rounded-lg hover:bg-gray-100 transition-colors"
              title="Logout"
            >
              <Icon name="logout" className="w-5 h-5 text-base" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export const Sidebar = () => {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: "dashboard" },
    { label: "Projects", href: "/projects", icon: "projects" },
    { label: "Tasks", href: "/tasks", icon: "tasks" },
  ];

  return (
    <aside className="w-64 border-r border-gray-200 bg-white flex flex-col justify-between hidden md:flex shrink-0">
      <div className="p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              <Icon name={item.icon} className={`w-5 h-5 text-base ${isActive ? "text-indigo-600" : "text-gray-400"}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-gray-200">
        <Link
          href="/projects?new=true"
          className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          <Icon name="plus" className="w-4 h-4 font-bold" />
          <span>New Project</span>
        </Link>
      </div>
    </aside>
  );
};
