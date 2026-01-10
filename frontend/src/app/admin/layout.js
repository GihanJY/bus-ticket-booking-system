"use client";
import { usePathname, useRouter } from 'next/navigation';
import { Users, Map, CalendarRange, Ticket, LogOut } from 'lucide-react';
import { authService } from '../../services';
import { useEffect } from 'react';

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  const handleLogout = () => {
    authService.logout();
  };

  const navigation = [
    { href: '/admin/users', name: 'User Management', icon: Users },
    { href: '/admin/routes', name: 'Bus Routes', icon: Map },
    { href: '/admin/schedules', name: 'Schedules', icon: CalendarRange },
    { href: '/admin/bookings', name: 'Bookings', icon: Ticket },
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans antialiased text-slate-900">
      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Map className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none">Admin Panel</h1>
            <p className="text-[10px] text-blue-400 font-bold uppercase tracking-widest mt-1">
              Bus Booking
            </p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span className="font-medium">{item.name}</span>
              </a>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-slate-400 hover:text-red-400 transition-colors rounded-xl hover:bg-slate-800"
          >
            <LogOut className="h-5 w-5" />
            <span className="font-medium">Exit Terminal</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
    </div>
  );
}