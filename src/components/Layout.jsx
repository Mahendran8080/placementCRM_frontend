import { Outlet, Link, useLocation } from 'react-router-dom';
import { Network, FolderKanban } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';

const Layout = () => {
  const location = useLocation();

  const navLinks = [
    { name: 'Overview', path: '/', icon: Network },
    { name: 'Batches', path: '/batches', icon: FolderKanban },
  ];

  return (
    <div className="min-h-screen flex text-slate-800 bg-[#f8fafc] font-sans">
      {/* Left Sidebar Fixed */}
      <aside className="w-64 fixed inset-y-0 left-0 bg-[#f8fafc] border-r border-slate-200 flex flex-col z-20">
        <div className="h-16 flex items-center px-6">
          <div className="w-7 h-7 rounded-md bg-indigo-600 flex items-center justify-center mr-3 shadow-sm">
            <span className="text-white font-bold text-xs tracking-tighter">CRM</span>
          </div>
          <span className="font-semibold tracking-tight text-slate-900 text-base">PlacementFlow</span>
        </div>

        <nav className="p-4 space-y-1 mt-2">
          <div className="text-[10px] font-semibold text-slate-400 mb-3 px-3 uppercase tracking-widest">Menu</div>
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path || 
                             (link.path !== '/' && location.pathname.startsWith(link.path));
            
            return (
              <Link
                key={link.name}
                to={link.path}
                className={clsx(
                  "relative flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors group",
                  isActive 
                    ? "text-indigo-700 bg-indigo-50" 
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                )}
              >
                <Icon className={clsx("w-4 h-4 mr-3", isActive ? "text-indigo-600" : "text-slate-400")} />
                {link.name}
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Main Container */}
      <div className="flex-1 ml-64 flex flex-col min-h-screen relative">
        {/* Top Navbar */}
        <header className="h-16 sticky top-0 bg-[#f8fafc]/80 backdrop-blur-md border-b border-slate-200 z-10 flex items-center justify-between px-8">
          <div className="flex items-center text-sm font-medium text-slate-600 capitalize">
            {location.pathname === '/' ? 'Dashboard' : location.pathname.split('/')[1]}
          </div>
          <div className="flex items-center gap-4">
             <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center font-medium text-slate-700 text-xs">
               HR
             </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="flex-1 h-full">
          <AnimatePresence mode="wait">
             <motion.div 
               key={location.pathname}
               initial={{ opacity: 0, y: 5 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -5 }}
               transition={{ duration: 0.15 }}
               className="page-container min-h-full"
             >
                <Outlet />
             </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default Layout;
