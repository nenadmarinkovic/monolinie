import {
  CheckListIcon,
  DashboardSquare01Icon,
  Folder01Icon,
  Invoice01Icon,
  Message01Icon,
} from "@hugeicons/core-free-icons";

export const PORTAL_NAV = [
  { href: "/portal", label: "Overview", icon: DashboardSquare01Icon },
  { href: "/portal/projects", label: "Projects", icon: Folder01Icon },
  { href: "/portal/requests", label: "Requests", icon: CheckListIcon },
  { href: "/portal/messages", label: "Messages", icon: Message01Icon },
  { href: "/portal/invoices", label: "Invoices", icon: Invoice01Icon },
];
