import type { IconSvgElement } from "@hugeicons/react";
import {
  AiMagicIcon,
  BrowserIcon,
  DashboardBrowsingIcon,
  MoreHorizontalCircle01Icon,
  ShoppingBag02Icon,
} from "@hugeicons/core-free-icons";

export const TYPE_DETAILS: Record<string, { icon: IconSvgElement; summary: string; description: string }> = {
  WEBSITE: { icon: BrowserIcon, summary: "Company sites and portfolios, with a contact form, booking calendar and a CMS you can update yourself.", description: "People visit to learn about you and get in touch. Company sites and portfolios, with a contact form or booking calendar, and a CMS you or your team can use without a developer." },
  SHOP: { icon: ShoppingBag02Icon, summary: "A full website with a shop built in. People browse and buy products, services, downloads or vouchers.", description: "A full website with a shop built in. People browse and buy products, services, downloads or vouchers, and you manage orders, stock and payments in one place, without extra tools." },
  PLATFORM: { icon: DashboardBrowsingIcon, summary: "Software your customers or your team log in to. Courses, client portals, dashboards, internal tools.", description: "Software your customers or your team log in to. Courses, client portals, dashboards and internal tools, with accounts, payments and an admin that lets you run it all yourself." },
  AUTOMATION: { icon: AiMagicIcon, summary: "Integrate AI into how your business works. Forms into PDFs, connected tools, less manual work.", description: "Integrate AI into how your business works. Forms into PDFs, connected tools and assistants that read, sort and write, so you and your team spend less time on manual work." },
  OTHER: { icon: MoreHorizontalCircle01Icon, summary: "Something else, or you’re not sure yet. Tell us in a few words.", description: "Something else, or you’re not sure yet. Tell us in a few words." },
};
