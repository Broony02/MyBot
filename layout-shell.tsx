import { Link, useLocation } from "wouter";
import { Gamepad2, Megaphone, ShoppingBag, Radio } from "lucide-react";
import { clsx } from "clsx";

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Callouts", icon: Megaphone },
    { href: "/services", label: "Services", icon: Gamepad2 },
    { href: "/market", label: "Market", icon: ShoppingBag },
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden font-body">
      {/* Discord-style Server Sidebar */}
      <aside className="w-[72px] bg-[#1E1F22] flex flex-col items-center py-3 gap-2 flex-shrink-0">
        <div className="w-12 h-12 bg-primary rounded-[16px] flex items-center justify-center text-white hover:rounded-[12px] transition-all duration-300 cursor-pointer mb-2 shadow-lg hover:bg-indigo-500 group">
          <Gamepad2 className="w-7 h-7 group-hover:scale-110 transition-transform" />
        </div>
        
        <div className="w-8 h-[2px] bg-[#35363C] rounded-full mb-2" />
        
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <div key={item.href} className="relative w-full flex justify-center group">
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full" />
              )}
              {!isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-2 bg-white rounded-r-full opacity-0 group-hover:opacity-100 transition-all duration-200" />
              )}
              
              <Link 
                href={item.href} 
                className={clsx(
                  "w-12 h-12 flex items-center justify-center rounded-[24px] transition-all duration-200 group-hover:rounded-[16px]",
                  isActive 
                    ? "bg-primary text-white" 
                    : "bg-[#313338] text-[#DBDEE1] group-hover:bg-primary group-hover:text-white"
                )}
              >
                <item.icon className="w-5 h-5" />
              </Link>
            </div>
          );
        })}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 bg-[#313338] flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-12 border-b border-[#26272D] flex items-center px-4 shadow-sm bg-[#313338] flex-shrink-0">
          <div className="flex items-center gap-2 text-[#949BA4] font-semibold">
             <Radio className="w-5 h-5" />
             <span className="text-white">PokeHub Dashboard</span>
             <span className="mx-2 w-[1px] h-4 bg-[#3F4147]" />
             <span className="text-sm font-normal">
               {location === '/' ? 'Active Callouts' : location === '/services' ? 'Services & Tools' : 'Marketplace Listings'}
             </span>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
          <div className="max-w-6xl mx-auto w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
