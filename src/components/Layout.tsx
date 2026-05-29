import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Search, Bell, ChevronDown } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user } = useAuth();

  return (
    <SidebarProvider style={{ ["--sidebar-width-icon" as any]: "4.5rem" }}>
      <div className="min-h-svh flex w-full bg-background">
        <AppSidebar />
        <main className="flex-1 flex flex-col min-h-0 w-0">
          <header className="h-16 lg:h-18 flex items-center justify-between px-4 lg:px-8 border-b bg-card/50 backdrop-blur-sm shadow-soft">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="lg:ml-1" />
            </div>
            
            {/* Center Search Input */}
            <div className="hidden md:flex items-center w-full max-w-md bg-muted/40 rounded-xl px-3 py-1.5 border border-border">
              <Search className="h-4 w-4 text-muted-foreground mr-2" />
              <input 
                type="text" 
                placeholder="Search creators by name, username or niche..." 
                className="bg-transparent border-0 outline-none text-xs w-full text-foreground placeholder:text-muted-foreground"
              />
              <span className="text-[10px] text-muted-foreground border border-border rounded px-1.5 py-0.5 bg-card ml-2">⌘K</span>
            </div>
            
            {/* Right side: Bell and Profile dropdown */}
            <div className="flex items-center gap-4">
              <button className="relative w-10 h-10 rounded-full hover:bg-muted transition-colors flex items-center justify-center">
                <Bell className="h-5 w-5 text-muted-foreground" />
                <span className="absolute top-2 right-2 w-4 h-4 bg-primary text-white text-[9px] font-bold rounded-full flex items-center justify-center">3</span>
              </button>
              
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-bold text-xs">
                  {user?.full_name?.charAt(0).toUpperCase() || 'G'}
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          </header>
          <div className="flex-1 p-4 lg:p-8 overflow-x-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
