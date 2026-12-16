"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { PORTAL_NAV } from "@/lib/portal-nav";
import { SETTINGS_NAV } from "@/lib/settings-nav";

const SECTIONS = [...PORTAL_NAV, { href: "/portal/settings", label: "Settings" }];

export function PortalBreadcrumb({ page: pageProp }: { page?: string }) {
  const pathname = usePathname();
  const page = pageProp ?? (pathname.startsWith("/portal/settings/") ? SETTINGS_NAV.find((item) => item.href === pathname)?.label : undefined);
  const section = SECTIONS.find((item) => item.href !== "/portal" && pathname.startsWith(item.href));

  if (!section) {
    return (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbPage>Overview</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    );
  }

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap">
        <BreadcrumbItem className="hidden md:inline-flex">
          <BreadcrumbLink asChild>
            <Link href="/portal">Portal</Link>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator className="hidden md:block" />
        <BreadcrumbItem>
          {page !== undefined ? (
            <BreadcrumbLink asChild>
              <Link href={section.href}>{section.label}</Link>
            </BreadcrumbLink>
          ) : (
            <BreadcrumbPage>{section.label}</BreadcrumbPage>
          )}
        </BreadcrumbItem>
        {page !== undefined && (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate">{page || <span className="inline-block h-3 w-28 animate-pulse rounded bg-muted align-middle" />}</BreadcrumbPage>
            </BreadcrumbItem>
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
