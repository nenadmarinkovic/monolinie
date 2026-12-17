import { LockPasswordIcon, PaintBoardIcon, UserCircleIcon, UserSettings01Icon } from "@hugeicons/core-free-icons";

export const SETTINGS_NAV = [
  { href: "/portal/settings", key: "profile", icon: UserCircleIcon },
  { href: "/portal/settings/account", key: "account", icon: UserSettings01Icon },
  { href: "/portal/settings/security", key: "security", icon: LockPasswordIcon },
  { href: "/portal/settings/appearance", key: "appearance", icon: PaintBoardIcon },
] as const;
