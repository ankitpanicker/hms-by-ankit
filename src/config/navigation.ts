import {
    LayoutDashboard,
    Users,
    Calendar,
    Stethoscope,
    BedDouble,
    FlaskConical,
    Pill,
    Receipt,
    ShieldCheck,
    FileText,
    Settings,
    Activity
} from "lucide-react";
import { NavItem } from "@/types/navigation.types";

export const NAVIGATION_ITEMS: NavItem[] = [
    {
        title: "Dashboard",
        href: "/",
        icon: LayoutDashboard,
        roles: ['superadmin', 'admin', 'doctor', 'nurse', 'reception', 'lab', 'pharmacy', 'accounts']
    },
    {
        title: "Patient Master",
        href: "/patients",
        icon: Users,
        roles: ['superadmin', 'admin', 'doctor', 'nurse', 'reception', 'accounts']
    },
    {
        title: "Appointments",
        href: "/appointments",
        icon: Calendar,
        roles: ['superadmin', 'admin', 'doctor', 'reception']
    },
    {
        title: "OPD",
        href: "/opd",
        icon: Stethoscope,
        roles: ['superadmin', 'admin', 'doctor', 'reception', 'nurse']
    },
    {
        title: "IPD / Admissions",
        href: "/ipd",
        icon: BedDouble,
        roles: ['superadmin', 'admin', 'doctor', 'nurse', 'accounts']
    },
    {
        title: "Laboratory",
        href: "/lab",
        icon: FlaskConical,
        roles: ['superadmin', 'admin', 'doctor', 'lab']
    },
    {
        title: "Pharmacy",
        href: "/pharmacy",
        icon: Pill,
        roles: ['superadmin', 'admin', 'doctor', 'pharmacy', 'nurse']
    },
    {
        title: "Billing & GST",
        href: "/billing",
        icon: Receipt,
        roles: ['superadmin', 'admin', 'accounts']
    },
    {
        title: "Ayushman Bharat",
        href: "/insurance",
        icon: ShieldCheck,
        roles: ['superadmin', 'admin', 'accounts', 'doctor']
    },
    {
        title: "Reports & Audit",
        href: "/reports",
        icon: FileText,
        roles: ['superadmin', 'admin']
    },
    {
        title: "Staff Management",
        href: "/staff",
        icon: Users,
        roles: ['superadmin', 'admin']
    },
    {
        title: "System Admin",
        href: "/admin",
        icon: Settings,
        roles: ['superadmin']
    }
];
