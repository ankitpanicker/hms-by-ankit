import { LucideIcon } from "lucide-react";
import { UserRole } from "./auth.types";

export interface NavItem {
    title: string;
    href: string;
    icon: LucideIcon;
    roles: readonly UserRole[];
    submenu?: {
        title: string;
        href: string;
    }[];
}
