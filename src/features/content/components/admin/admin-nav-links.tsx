"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { ADMIN_SECTIONS } from "@/features/content/data/admin";

interface AdminNavLinkProps {
  href: string;
  pathname: string | null;
  inactiveClassName?: string;
  children: ReactNode;
}

function isActiveRoute(pathname: string | null, href: string): boolean {
  if (!pathname) return false;
  if (href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function AdminNavLink({
  href,
  pathname,
  inactiveClassName = "text-muted",
  children,
}: AdminNavLinkProps) {
  const isActive = isActiveRoute(pathname, href);

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={`flex min-h-11 items-center rounded-md border-l-4 px-3 text-sm font-semibold transition-colors ${
        isActive
          ? "border-brand bg-surface text-brand"
          : `border-transparent ${inactiveClassName} hover:bg-surface hover:text-brand`
      }`}
    >
      {children}
    </Link>
  );
}

function AdminNavLinksList({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Secciones del panel">
      <ul className="space-y-1">
        <li>
          <AdminNavLink
            href="/admin"
            pathname={pathname}
            inactiveClassName="text-ink"
          >
            Dashboard
          </AdminNavLink>
        </li>
        {ADMIN_SECTIONS.map((section) => (
          <li key={section.key}>
            <AdminNavLink
              href={section.route}
              pathname={pathname}
            >
              {section.label}
            </AdminNavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function ActiveAdminNavLinks() {
  return <AdminNavLinksList pathname={usePathname()} />;
}

export function AdminNavLinks() {
  return (
    <Suspense fallback={<AdminNavLinksList pathname={null} />}>
      <ActiveAdminNavLinks />
    </Suspense>
  );
}
