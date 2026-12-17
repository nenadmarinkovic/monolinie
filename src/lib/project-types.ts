import type { IconSvgElement } from "@hugeicons/react";
import {
  AiMagicIcon,
  BrowserIcon,
  DashboardBrowsingIcon,
  Idea01Icon,
  ShoppingBag02Icon,
} from "@hugeicons/core-free-icons";

export const TYPE_ICONS: Record<string, IconSvgElement> = {
  WEBSITE: BrowserIcon,
  SHOP: ShoppingBag02Icon,
  PLATFORM: DashboardBrowsingIcon,
  AUTOMATION: AiMagicIcon,
  OTHER: Idea01Icon,
};
