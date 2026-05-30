import { LayoutDashboard, Users, Settings, BarChart3 } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Users, label: 'Lead Stream', path: '/leads' },
  { icon: BarChart3, label: 'Analytics', path: '/analytics' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <div className="w-64 bg-muted h-screen border-r border-white/10 flex flex-col">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-2xl font-bold tracking-tighter text-accent">FORMORA</h1>
        <p className="text-[10px] text-muted-foreground tracking-[0.2em] uppercase mt-1">Visionary Revenue</p>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200",
              location.pathname === item.path
                ? "bg-accent text-accent-foreground shadow-lg"
                : "text-muted-foreground hover:bg-white/5 hover:text-accent"
            )}
          >
            <item.icon size={20} />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>
      <div className="p-6 border-t border-white/10">
        <div className="flex items-center space-x-3 bg-white/5 p-3 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-accent-foreground text-xs font-bold">
            JD
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-medium truncate">Dr. Julianne</p>
            <p className="text-[10px] text-muted-foreground truncate">Beverly Hills Clinic</p>
          </div>
        </div>
      </div>
    </div>
  );
}
