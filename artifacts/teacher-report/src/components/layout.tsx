import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabase";
import { BookOpen, LayoutDashboard, PlusCircle, List, Printer, User, LogOut } from "lucide-react";

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
}

export function Layout({ children, title }: LayoutProps) {
  const [, navigate] = useLocation();

  async function handleLogout() {
    if (!confirm("Do you want to logout?")) return;
    await supabase.auth.signOut();
    navigate("/login");
  }

  const nav = [
    { href: "/dashboard", label: "Dashboard / ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", Icon: LayoutDashboard },
    { href: "/add-record", label: "Add Record / ದಾಖಲೆ ಸೇರಿಸಿ", Icon: PlusCircle },
    { href: "/view-records", label: "View Records / ದಾಖಲೆ ನೋಡಿ", Icon: List },
    { href: "/print-report", label: "Print Report / ವರದಿ ಮುದ್ರಿಸಿ", Icon: Printer },
    { href: "/profile", label: "Profile / ಪ್ರೊಫೈಲ್", Icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      <aside className="md:w-64 md:min-h-screen bg-sidebar text-sidebar-foreground flex-shrink-0">
        <div className="p-5 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-sidebar-primary" />
            <div>
              <p className="font-bold text-sm leading-tight">Teacher Daily</p>
              <p className="text-xs text-sidebar-foreground/70">Record System</p>
            </div>
          </div>
        </div>
        <nav className="p-3 flex flex-col gap-1 flex-1">
          {nav.map(({ href, label, Icon }) => (
            <NavLink key={href} href={href} label={label} Icon={Icon} />
          ))}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout / ಲಾಗ್‌ಔಟ್
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        {title && (
          <header className="bg-white border-b px-6 py-4 flex-shrink-0">
            <h1 className="text-xl font-semibold text-foreground">{title}</h1>
          </header>
        )}
        <div className="flex-1 p-4 md:p-6 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}

function NavLink({ href, label, Icon }: { href: string; label: string; Icon: React.ElementType }) {
  const [location, navigate] = useLocation();
  const active = location === href || location.startsWith(href + "?");

  return (
    <button
      onClick={() => navigate(href)}
      className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors text-left ${
        active
          ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
      }`}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      {label}
    </button>
  );
}

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const [, navigate] = useLocation();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session?.user) {
        navigate("/login");
      } else {
        setChecking(false);
      }
    });
  }, [navigate]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground text-sm">Loading...</div>
      </div>
    );
  }
  return <>{children}</>;
}
