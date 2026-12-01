"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Tag, CreditCard, Banknote, Link as LinkIcon, Shield, User, Headphones, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const MENUS: Record<string, any[]> = {
  owner: [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Accounts", href: "/accounts", icon: Users },
    { name: "Offers", href: "/offers", icon: Tag },
    { name: "Withdrawals", href: "/withdrawals", icon: Banknote },
    { name: "Audit Logs", href: "/audit", icon: Shield },
    { name: "Profile", href: "/profile", icon: User },
    { name: "Support", href: "/support", icon: Headphones },
  ],
  admin: [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Accounts", href: "/accounts", icon: Users },
    { name: "Offers", href: "/offers", icon: Tag },
    { name: "Withdrawals", href: "/withdrawals", icon: Banknote },
    { name: "Profile", href: "/profile", icon: User },
    { name: "Support", href: "/support", icon: Headphones },
  ],
  employee: [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Accounts", href: "/accounts", icon: Users },
    { name: "Offers", href: "/offers", icon: Tag },
    { name: "Profile", href: "/profile", icon: User },
    { name: "Support", href: "/support", icon: Headphones },
  ],
  publisher: [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Accounts", href: "/accounts", icon: Users },
    { name: "Offers", href: "/offers", icon: Tag },
    { name: "Withdrawals", href: "/withdrawals", icon: Banknote },
    { name: "Profile", href: "/profile", icon: User },
    { name: "Support", href: "/support", icon: Headphones },
  ],
  affiliate: [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Offers", href: "/offers", icon: Tag },
    { name: "My Short Links", href: "/shortener", icon: LinkIcon }, // Affiliate ka Shortener feature
    { name: "Withdrawals", href: "/withdrawals", icon: Banknote },
    { name: "Profile", href: "/profile", icon: User },
    { name: "Support", href: "/support", icon: Headphones },
  ],
};

export function Sidebar({ role }: { role: string }) {
  const pathname = usePathname();
  // Agar koi role match nahi hota, toh default me Affiliate ka menu dikhega
  const menuItems = MENUS[role] || MENUS.affiliate; 

  return (
    <aside className="w-64 bg-surface border-r border-border min-h-screen flex flex-col hidden md:flex fixed top-0 left-0 z-40">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold">T</div>
        <div>
          <div className="font-bold text-lg leading-tight">TASKSIO</div>
          <div className="text-xs text-text-secondary capitalize">{role}</div>
        </div>
      </div>
      <nav className="flex-1 px-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition",
                active 
                  ? "bg-primary/10 text-primary font-semibold" 
                  : "text-text-secondary hover:bg-[#fafafa] hover:text-text"
              )}
            >
              <Icon size={18} />
              <span className="text-sm">{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border mt-auto">
        <form action="/api/auth/logout" method="POST">
          <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-danger hover:bg-danger/10 w-full transition">
            <LogOut size={18} />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
