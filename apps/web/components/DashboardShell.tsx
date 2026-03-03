"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import {
  LayoutDashboard,
  ToggleLeft,
  BarChart2,
  Settings,
  CreditCard,
  Flag,
  Menu,
  LogOut,
} from "lucide-react";

interface DashboardShellProps {
  children: React.ReactNode;
  workspaceName: string;
  plan: "free" | "indie" | "pro";
  userEmail: string;
}

const navItems = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/flags", label: "Flags", icon: ToggleLeft },
  { href: "/analytics", label: "Analytics", icon: BarChart2 },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/billing", label: "Billing", icon: CreditCard },
];

const planColors: Record<string, string> = {
  free: "bg-slate-700 text-slate-300",
  indie: "bg-orange-900/50 text-orange-300",
  pro: "bg-orange-800/50 text-orange-200",
};

export default function DashboardShell({
  children,
  workspaceName,
  plan,
  userEmail,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  const Sidebar = () => (
    <div className="flex h-full flex-col bg-[#1e293b]">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-[#334155]">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500">
          <Flag className="h-4 w-4 text-white" />
        </div>
        <span className="text-lg font-bold text-white tracking-tight">FlagKit</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive(href)
                ? "bg-orange-500/10 text-orange-400 border-l-2 border-orange-500 pl-[10px]"
                : "text-slate-400 hover:bg-slate-700/50 hover:text-slate-200"
            }`}
          >
            <Icon className="h-4 w-4 flex-shrink-0" />
            {label}
          </Link>
        ))}
      </nav>

      {/* Workspace + plan */}
      <div className="border-t border-[#334155] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="h-7 w-7 rounded-md bg-orange-600 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-white">
                {workspaceName.charAt(0).toUpperCase()}
              </span>
            </div>
            <span className="text-sm font-medium text-slate-200 truncate">{workspaceName}</span>
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${planColors[plan]}`}>
            {plan.charAt(0).toUpperCase() + plan.slice(1)}
          </span>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-700/50 hover:text-slate-300 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#0f172a] text-white overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden lg:flex w-60 flex-shrink-0 flex-col">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-60 h-full">
            <Sidebar />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex h-14 items-center gap-4 border-b border-[#334155] px-4 lg:px-6">
          <button
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <div className="h-7 w-7 rounded-full bg-slate-700 flex items-center justify-center">
              <span className="text-xs text-slate-300">
                {userEmail.charAt(0).toUpperCase()}
              </span>
            </div>
            <span className="hidden sm:block truncate max-w-[160px]">{userEmail}</span>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
