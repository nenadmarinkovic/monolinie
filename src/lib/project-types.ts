import type { IconSvgElement } from "@hugeicons/react";
import {
  AiMagicIcon,
  BrowserIcon,
  DashboardBrowsingIcon,
  MoreHorizontalCircle01Icon,
  ShoppingBag02Icon,
} from "@hugeicons/core-free-icons";

export const TYPE_DETAILS: Record<string, { icon: IconSvgElement; description: string }> = {
  WEBSITE: { icon: BrowserIcon, description: "People visit to learn about you and get in touch. Company sites and portfolios, with a contact form or booking calendar, and a CMS you or your team can use without a developer." },
  SHOP: { icon: ShoppingBag02Icon, description: "A full website with a shop built in. People browse and buy products, services, downloads or vouchers, and you manage orders, stock and payments in one place, without extra tools." },
  PLATFORM: { icon: DashboardBrowsingIcon, description: "Software your customers or your team log in to. Courses, client portals, dashboards and internal tools, with accounts, payments and an admin that lets you run it all yourself." },
  AUTOMATION: { icon: AiMagicIcon, description: "Integrate AI into how your business works. Forms into PDFs, connected tools and assistants that read, sort and write, so you and your team spend less time on manual work." },
  OTHER: { icon: MoreHorizontalCircle01Icon, description: "Something else, or you’re not sure yet. Tell us in a few words." },
};
