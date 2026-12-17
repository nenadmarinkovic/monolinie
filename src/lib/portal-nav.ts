import {
  CheckListIcon,
  DashboardSquare01Icon,
  Folder01Icon,
  Invoice01Icon,
  Message01Icon,
} from "@hugeicons/core-free-icons";

export const PORTAL_NAV = [
  { href: "/portal", key: "overview", icon: DashboardSquare01Icon },
  { href: "/portal/projects", key: "projects", icon: Folder01Icon },
  { href: "/portal/requests", key: "requests", icon: CheckListIcon },
  { href: "/portal/messages", key: "messages", icon: Message01Icon },
  { href: "/portal/invoices", key: "invoices", icon: Invoice01Icon },
] as const;
