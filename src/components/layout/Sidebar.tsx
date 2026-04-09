import { NavLink } from "react-router-dom";
import {
  Activity,
  BellRing,
  Building2,
  LayoutDashboard,
  Settings,
  ShieldCheck,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
  adminOnly?: boolean;
}

const items: NavItem[] = [
  { to: "/", label: "Panel general", icon: LayoutDashboard, end: true },
  { to: "/clinics", label: "Clínicas", icon: Building2 },
  { to: "/alerts", label: "Alertas", icon: BellRing },
  { to: "/certificates", label: "Certificados", icon: ShieldCheck },
  { to: "/settings", label: "Configuración", icon: Settings, adminOnly: true },
];

export function Sidebar() {
  const { isAdmin } = useAuth();
  const visible = items.filter((item) => !item.adminOnly || isAdmin);

  return (
    <aside className="hidden h-screen w-64 shrink-0 border-r bg-card md:block">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <Activity className="h-5 w-5 text-primary" />
        <span className="font-semibold">X-Road Monitor</span>
      </div>
      <nav className="space-y-1 p-4">
        {visible.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                isActive
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground",
              )
            }
          >
            <item.icon className="h-4 w-4" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="absolute bottom-4 left-4 right-4 text-[10px] text-muted-foreground">
        Solo métricas técnicas. Sin datos clínicos.
      </div>
    </aside>
  );
}
