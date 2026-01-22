import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { NAVIGATION_ITEMS } from "@/config/navigation";
import { useAuthStore } from "@/stores/authStore";
import { Activity, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";

export function Sidebar() {
    const { user, logout } = useAuthStore();
    const location = useLocation();

    if (!user) return null;

    const filteredNavEntry = NAVIGATION_ITEMS.filter(item =>
        item.roles.includes(user.role)
    );

    return (
        <div className="flex h-screen w-64 flex-col border-r bg-card">
            <div className="flex h-16 items-center px-6 border-b">
                <Activity className="h-6 w-6 text-primary mr-2" />
                <span className="text-lg font-bold tracking-tight">CareConnect HMS</span>
            </div>

            <ScrollArea className="flex-1 py-6 px-4">
                <div className="space-y-1">
                    {filteredNavEntry.map((item) => (
                        <Button
                            key={item.href}
                            variant={location.pathname === item.href ? "secondary" : "ghost"}
                            className={cn(
                                "w-full justify-start",
                                location.pathname === item.href && "text-primary font-semibold"
                            )}
                            asChild
                        >
                            <Link to={item.href}>
                                <item.icon className="mr-2 h-4 w-4" />
                                {item.title}
                                {((user.role === 'reception' && item.title === 'Patient Registration') ||
                                    (user.role === 'doctor' && item.title === 'Consultation') ||
                                    (user.role === 'nurse' && item.title === 'IPD Management')) && (
                                        <Badge variant="outline" className="ml-auto text-xs h-5 px-2 border-primary text-primary">
                                            START HERE
                                        </Badge>
                                    )}
                            </Link>
                        </Button>
                    ))}
                </div>
            </ScrollArea>

            <div className="border-t p-4">
                <div className="flex items-center gap-3 mb-4">
                    <Avatar>
                        <AvatarImage src={user.avatarUrl} />
                        <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                        <span className="text-sm font-medium leading-none truncate max-w-[120px]">{user.name}</span>
                        <span className="text-xs text-muted-foreground truncate max-w-[120px]">{user.role}</span>
                    </div>
                </div>
                <Button variant="outline" className="w-full justify-start" onClick={logout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Log Out
                </Button>
            </div>
        </div>
    );
}
