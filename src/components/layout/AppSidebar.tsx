import { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Truck,
  PackageCheck,
  Users,
  BarChart3,
  Settings,
  ChevronDown,
  Warehouse,
  Menu,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarHeader,
  SidebarFooter,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

interface SubMenuItem {
  title: string;
  url: string;
}

interface MenuItem {
  title: string;
  icon: React.ElementType;
  url?: string;
  subItems?: SubMenuItem[];
}

const menuItems: MenuItem[] = [
  {
    title: "Dashboard",
    icon: LayoutDashboard,
    subItems: [
      { title: "Overview", url: "/" },
      { title: "Today's Movements", url: "/dashboard/movements" },
      { title: "Alerts", url: "/dashboard/alerts" },
      { title: "Quick Stats", url: "/dashboard/stats" },
    ],
  },
  {
    title: "Inventory",
    icon: Package,
    subItems: [
      { title: "Stock Summary", url: "/inventory" },
      { title: "Lots & Expiry", url: "/inventory/lots" },
      { title: "Bin Locations", url: "/inventory/locations" },
      { title: "Adjustments", url: "/inventory/adjustments" },
      { title: "Cycle Count", url: "/inventory/cycle" },
    ],
  },
  {
    title: "Receiving",
    icon: Truck,
    subItems: [
      { title: "Purchase Orders", url: "/receiving" },
      { title: "Receive Goods", url: "/receiving/goods" },
      { title: "Put-away", url: "/receiving/putaway" },
    ],
  },
  {
    title: "Outbound",
    icon: PackageCheck,
    subItems: [
      { title: "Sales Orders", url: "/outbound" },
      { title: "Pick & Pack", url: "/outbound/pickpack" },
      { title: "Dispatch", url: "/outbound/dispatch" },
      { title: "RTS / Returns", url: "/outbound/rts" },
    ],
  },
  {
    title: "Clients",
    icon: Users,
    subItems: [
      { title: "Client List", url: "/clients" },
      { title: "Stock Ledger", url: "/clients/ledger" },
      { title: "Handlers", url: "/clients/handlers" },
      { title: "Credit Terms", url: "/clients/credit" },
    ],
  },
  {
    title: "Reports",
    icon: BarChart3,
    subItems: [
      { title: "Stock Aging", url: "/reports" },
      { title: "Movement History", url: "/reports/movement" },
      { title: "Expiry Alerts", url: "/reports/expiry" },
      { title: "Low Stock", url: "/reports/lowstock" },
      { title: "Damage / Loss", url: "/reports/damage" },
    ],
  },
  {
    title: "Settings",
    icon: Settings,
    subItems: [
      { title: "Users & Roles", url: "/settings" },
      { title: "Products", url: "/settings/products" },
      { title: "Locations", url: "/settings/locations" },
      { title: "Branches", url: "/settings/branches" },
      { title: "System", url: "/settings/system" },
    ],
  },
];

export function AppSidebar() {
  const location = useLocation();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [openMenus, setOpenMenus] = useState<string[]>(["Dashboard"]);

  const isActive = (url: string) => location.pathname === url;
  const isMenuActive = (item: MenuItem) =>
    item.subItems?.some((sub) => location.pathname === sub.url) || false;

  const toggleMenu = (title: string) => {
    setOpenMenus((prev) =>
      prev.includes(title)
        ? prev.filter((t) => t !== title)
        : [...prev, title]
    );
  };

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="border-b border-sidebar-border bg-sidebar">
        <div className="flex items-center gap-3 px-4 py-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Warehouse className="h-6 w-6" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="font-bold text-sidebar-foreground">PhilEx</span>
              <span className="text-xs text-sidebar-foreground/70">
                Warehouse Management
              </span>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="bg-sidebar">
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50 uppercase text-xs tracking-wider px-4">
            Main Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <Collapsible
                  key={item.title}
                  open={openMenus.includes(item.title)}
                  onOpenChange={() => toggleMenu(item.title)}
                >
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton
                        className={cn(
                          "w-full justify-between hover:bg-sidebar-accent",
                          isMenuActive(item) && "bg-sidebar-accent text-sidebar-accent-foreground"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <item.icon className="h-5 w-5" />
                          {!isCollapsed && <span>{item.title}</span>}
                        </div>
                        {!isCollapsed && item.subItems && (
                          <ChevronDown
                            className={cn(
                              "h-4 w-4 transition-transform",
                              openMenus.includes(item.title) && "rotate-180"
                            )}
                          />
                        )}
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    {!isCollapsed && item.subItems && (
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.subItems.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.url}>
                              <SidebarMenuSubButton
                                asChild
                                isActive={isActive(subItem.url)}
                              >
                                <Link to={subItem.url}>{subItem.title}</Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    )}
                  </SidebarMenuItem>
                </Collapsible>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border bg-sidebar p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sidebar-accent text-sidebar-accent-foreground text-sm font-medium">
            JD
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-medium text-sidebar-foreground">
                Juan Dela Cruz
              </span>
              <span className="text-xs text-sidebar-foreground/70">Admin</span>
            </div>
          )}
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
