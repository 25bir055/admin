'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Layers,
  Warehouse,
  Users,
  CreditCard,
  Truck,
  RotateCcw,
  Tag,
  MessageSquareText,
  Globe,
  TrendingUp,
  DollarSign,
  Bell,
  ShieldCheck,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onLogout: () => void;
  unreadCount?: number;
}

export default function Sidebar({ collapsed, onToggle, onLogout, unreadCount = 0 }: SidebarProps) {
  const pathname = usePathname();

  const menuGroups = [
    {
      title: 'Main',
      items: [
        { name: 'Dashboard', href: '/', icon: LayoutDashboard },
        { name: 'Orders', href: '/orders', icon: ShoppingBag },
        { name: 'Products', href: '/products', icon: Package },
        { name: 'Categories', href: '/categories', icon: Layers },
        { name: 'Inventory', href: '/inventory', icon: Warehouse },
        { name: 'Customers', href: '/customers', icon: Users },
      ]
    },
    {
      title: 'Sales & Logistics',
      items: [
        { name: 'Payments', href: '/payments', icon: CreditCard },
        { name: 'Shipping', href: '/shipping', icon: Truck },
        { name: 'Returns & Refunds', href: '/returns', icon: RotateCcw },
        { name: 'Offers & Coupons', href: '/coupons', icon: Tag },
        { name: 'Reviews', href: '/reviews', icon: MessageSquareText },
      ]
    },
    {
      title: 'Management & Content',
      items: [
        { name: 'Website Customization', href: '/website', icon: Globe },
        { name: 'Analytics & Reports', href: '/reports', icon: TrendingUp },
        { name: 'Profit & Expenses', href: '/financials', icon: DollarSign },
        { name: 'Notifications', href: '/notifications', icon: Bell, badge: unreadCount },
        { name: 'Staff Management', href: '/staff', icon: ShieldCheck },
        { name: 'Settings', href: '/settings', icon: Settings },
      ]
    }
  ];

  return (
    <aside
      className={`fixed top-0 left-0 z-30 h-screen bg-plum text-white transition-all duration-300 flex flex-col justify-between shadow-xl ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gold text-plum flex items-center justify-center font-bold font-serif text-lg shadow">
                S
              </div>
              <div>
                <h1 className="font-serif text-lg font-bold tracking-wide text-white leading-none">SHIVANI SILKS</h1>
                <p className="text-[10px] text-gold uppercase tracking-widest font-semibold mt-0.5">Admin Portal</p>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-10 h-10 mx-auto rounded-full bg-gold text-plum flex items-center justify-center font-bold font-serif text-xl shadow">
              S
            </div>
          )}
          <button
            onClick={onToggle}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Navigation Links */}
        <div className="p-3 space-y-6 overflow-y-auto max-h-[calc(100vh-8rem)]">
          {menuGroups.map((group, idx) => (
            <div key={idx}>
              {!collapsed && (
                <p className="text-[10px] uppercase font-bold text-gold/80 px-3 mb-2 tracking-wider">
                  {group.title}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-gold text-charcoal font-bold shadow-md'
                          : 'text-white/80 hover:bg-white/10 hover:text-white'
                      }`}
                      title={collapsed ? item.name : undefined}
                    >
                      <Icon size={20} className={isActive ? 'text-charcoal' : 'text-white/80'} />
                      {!collapsed && <span className="flex-1 truncate">{item.name}</span>}
                      {!collapsed && item.badge !== undefined && item.badge > 0 && (
                        <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Logout Footer */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-200 hover:bg-red-500/20 hover:text-red-100 transition-all"
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut size={20} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
