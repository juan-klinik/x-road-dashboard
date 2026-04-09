import { Link, useLocation } from "react-router-dom";
import { LogOut, User } from "lucide-react";

import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { ConnectionIndicator } from "./ConnectionIndicator";
import { ThemeToggle } from "./ThemeToggle";

const SEGMENT_LABELS: Record<string, string> = {
  "": "Panel general",
  clinics: "Clínicas",
  alerts: "Alertas",
  certificates: "Certificados",
  settings: "Configuración",
};

function buildBreadcrumb(pathname: string): Array<{ label: string; to: string }> {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) {
    return [{ label: "Panel general", to: "/" }];
  }
  const crumbs: Array<{ label: string; to: string }> = [
    { label: "Panel general", to: "/" },
  ];
  let acc = "";
  for (const segment of segments) {
    acc += `/${segment}`;
    crumbs.push({ label: SEGMENT_LABELS[segment] ?? segment, to: acc });
  }
  return crumbs;
}

export function TopBar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const crumbs = buildBreadcrumb(location.pathname);
  const initials = (user?.full_name || user?.email || "?")
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b bg-background/95 px-6 backdrop-blur">
      <nav className="flex items-center gap-1 text-sm text-muted-foreground">
        {crumbs.map((crumb, idx) => (
          <span key={crumb.to} className="flex items-center gap-1">
            {idx > 0 && <span className="text-muted-foreground/50">/</span>}
            <Link
              to={crumb.to}
              className="rounded px-1 hover:bg-accent hover:text-foreground"
            >
              {crumb.label}
            </Link>
          </span>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <ConnectionIndicator />
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <Avatar>
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span>{user?.full_name ?? "Usuario"}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  {user?.email}
                </span>
                <span className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">
                  Rol: {user?.role}
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => void 0} disabled>
              <User className="mr-2 h-4 w-4" />
              <span>Mi cuenta</span>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => logout()}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Cerrar sesión</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
