'use client';

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { LayoutDashboard, PlusCircle, Settings, LogOut, Vote, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
};

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const indicatorRef = useRef<HTMLSpanElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const navItems: NavItem[] = [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/create", label: "Create Election", icon: PlusCircle },
    { href: "/admin/manage", label: "Manage Elections", icon: Settings },
    { href: "/admin/history", label: "Vote History", icon: Vote },
    { href: "/admin/whitelist", label: "Whitelist", icon: UserCheck },
  ];

  const syncActiveIndex = () => {
    const index = navItems.findIndex((item) => item.href === pathname);
    if (index !== -1) {
      setActiveIndex(index);
      const target = itemRefs.current[index];
      if (target) {
        moveIndicator(target);
      }
    }
  };

  useEffect(() => {
    syncActiveIndex();
    const handleResize = () => {
      const current = itemRefs.current[activeIndex];
      if (current) {
        moveIndicator(current, false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/admin/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const moveIndicator = (target: HTMLElement, animated = true) => {
    if (!containerRef.current || !indicatorRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    const top = targetRect.top - containerRect.top + containerRef.current.scrollTop;
    const height = targetRect.height;

    indicatorRef.current.style.setProperty('--sidebar-indicator-top', `${top}px`);
    indicatorRef.current.style.setProperty('--sidebar-indicator-height', `${height}px`);
    indicatorRef.current.style.opacity = '1';

    if (!animated) {
      indicatorRef.current.style.transition = 'none';
      requestAnimationFrame(() => {
        indicatorRef.current?.style.removeProperty('transition');
      });
    }
  };

  const handleMouseEnter = (event: MouseEvent<HTMLButtonElement>, index: number) => {
    const target = event.currentTarget;
    moveIndicator(target);
    indicatorRef.current?.classList.add('sidebar-indicator-hover');
  };

  const handleMouseLeave = () => {
    const current = itemRefs.current[activeIndex];
    if (current) {
      moveIndicator(current);
    }
    indicatorRef.current?.classList.remove('sidebar-indicator-hover');
  };

  return (
    <aside className="fixed left-0 top-20 bottom-0 w-64 border-r border-border bg-card px-4 pb-6 pt-4 overflow-y-auto">
      <div ref={containerRef} className="relative flex h-full flex-col gap-2 sidebar-nav">
        <span ref={indicatorRef} className="sidebar-indicator" aria-hidden />
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link key={item.href} href={item.href}>
              <Button
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                variant="ghost"
                className={`sidebar-link ${isActive ? 'sidebar-link-active' : ''}`}
                onMouseEnter={(event) => handleMouseEnter(event, index)}
                onMouseLeave={handleMouseLeave}
                onFocus={(event) => moveIndicator(event.currentTarget)}
                onBlur={handleMouseLeave}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Button>
            </Link>
          );
        })}

        <div className="mt-auto border-t border-border pt-4">
          <Button
            variant="ghost"
            className="sidebar-link sidebar-link-danger"
            onClick={handleLogout}
            onMouseEnter={(event) => moveIndicator(event.currentTarget)}
            onMouseLeave={handleMouseLeave}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Logout
          </Button>
        </div>
      </div>
    </aside>
  );
}
