import { BarChart3, Search, UserPlus, LogOut, Zap, User } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarTrigger,
  useSidebar,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/AuthContext";
import affixLogo from "@/assets/affix-logo.png";

const menuItems = [
  { title: "Discover", url: "/", icon: Search, description: "Find influencers" },
  { title: "Dashboard", url: "/dashboard", icon: BarChart3, description: "Analytics & insights" },
  { title: "Campaigns", url: "/campaigns", icon: Zap, description: "Manage campaigns" },
  { title: "Add Profile", url: "/add-profile", icon: UserPlus, description: "Add influencer" },
  { title: "Profile", url: "/profile", icon: User, description: "My profile" },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const currentPath = location.pathname;
  const collapsed = state === "collapsed";
  const { logout, user } = useAuth();

  const isActive = (path: string) => currentPath === path;
  const getNavClasses = ({ isActive }: { isActive: boolean }) =>
    isActive 
      ? "text-primary font-bold"
      : "text-slate-550 dark:text-slate-400 hover:text-foreground";

  return (
    <Sidebar collapsible="icon" className="border-r border-slate-200 dark:border-slate-800 shadow-sm">
      <SidebarHeader className={`${collapsed ? "p-2" : "p-4"} border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950`}>
        <div className={`flex items-center ${collapsed ? "justify-center" : "justify-start pl-2"}`}>
          {!collapsed && (
            <div className="flex items-center gap-3 py-2">
              <img src={affixLogo} alt="Affix logo" className="h-10 lg:h-12 w-auto object-contain" />
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className={`${collapsed ? "px-2 py-4" : "px-2 lg:px-3 py-4 lg:py-6"} bg-white dark:bg-slate-900`}>
        <SidebarGroup>
          {state !== "collapsed"}
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1 lg:space-y-2">
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild className="h-12 lg:h-14 rounded-xl transition-all duration-300 group hover:shadow-md">
                    <NavLink to={item.url} end className={getNavClasses}>
                      <div className={`flex items-center w-full ${collapsed ? "justify-center" : "gap-3 lg:gap-4"}`}>
                        <div className={`${collapsed ? "h-8 w-8 lg:h-10 lg:w-10" : "p-1.5 lg:p-2"} rounded-xl transition-all duration-200 flex items-center justify-center ${
                          isActive(item.url)
                            ? "bg-primary/20 text-primary"
                            : collapsed
                              ? "bg-muted text-foreground"
                              : "group-hover:bg-muted text-foreground"
                        }`}>
                          <item.icon className="h-4 w-4 lg:h-5 lg:w-5" />
                        </div>
                        {!collapsed && (
                          <div className="flex-1 min-w-0">
                            <div className="font-semibold text-xs lg:text-sm truncate">{item.title}</div>
                            <div className="text-xs opacity-70 truncate hidden lg:block">{item.description}</div>
                          </div>
                        )}
                      </div>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto space-y-4">
          {/* Upgrade to Pro Card */}
          {!collapsed && (
            <div className="mx-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center shadow-sm">
              <div className="text-primary font-bold text-xs flex items-center justify-center gap-1">
                👑 Upgrade to Pro
              </div>
              <p className="text-muted-foreground text-[10px] mt-1 leading-normal">
                Unlock advanced analytics, unlimited exports & more.
              </p>
              <button className="w-full mt-3 h-8 text-[11px] font-bold bg-primary hover:bg-primary/95 text-white rounded-xl shadow-sm transition-all duration-200">
                Upgrade Now &gt;
              </button>
            </div>
          )}

          {/* User Profile Card */}
          {!collapsed && user && (
            <div className="flex items-center gap-3 p-3 bg-muted/40 dark:bg-slate-900 border border-border rounded-2xl mx-3 shadow-sm">
              <div className="w-9 h-9 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-sm">
                {user.full_name?.charAt(0).toUpperCase() || 'G'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-xs text-foreground truncate">{user.full_name || 'Gani'}</div>
                <div className="text-[10px] text-muted-foreground capitalize truncate">
                  {user.role ? user.role.replace('_', ' ') : 'User'}
                </div>
              </div>
            </div>
          )}

          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton 
                onClick={logout}
                className="h-12 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all duration-300 group"
              >
                <div className={`flex items-center w-full ${collapsed ? "justify-center" : "gap-4 px-3"}`}>
                  <div className={`rounded-xl transition-all duration-200 ${collapsed ? "h-10 w-10 bg-muted text-foreground" : "p-2 group-hover:bg-destructive/20"}`}>
                    <LogOut className="h-5 w-5" />
                  </div>
                  {!collapsed && <span className="font-semibold text-xs">Logout</span>}
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarContent>
      {/* Clickable rail to reopen when collapsed */}
      <SidebarRail />
    </Sidebar>
  );
}
