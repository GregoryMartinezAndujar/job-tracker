import { Bell, BriefcaseBusiness, Building, FileText, Globe, LayoutDashboard, LogOut, Menu, Moon, Plus, Search, Sun, User, X } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api, setToken } from '../services/api.js';
import { useSearch } from './SearchContext.jsx';

export default function AppLayout() {
  const navigate = useNavigate();
  const { search, setSearch } = useSearch();
  const [user, setUser] = useState(null);
  const [dark, setDark] = useState(() => localStorage.getItem('dark') === 'true');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    api.me().then(({ user }) => setUser(user)).catch(() => navigate('/login'));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('dark', dark);
  }, [dark]);

  function closeMenu() {
    setMenuOpen(false);
  }

  function logout() {
    setToken('');
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-stone-50 text-ink dark:bg-stone-950 dark:text-stone-100">
      {menuOpen ? (
        <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={closeMenu} />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-stone-200 bg-white p-5 transition-transform duration-200 dark:border-stone-800 dark:bg-stone-900 lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-lg font-semibold">
            <span className="grid size-10 place-items-center rounded-md bg-mint text-white">
              <BriefcaseBusiness size={20} />
            </span>
            Job Tracker
          </div>
          <button onClick={closeMenu} className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 lg:hidden">
            <X size={18} />
          </button>
        </div>

        <nav className="mt-8 space-y-2">
          <NavItem to="/" icon={<LayoutDashboard size={18} />} label="Panel" onClick={closeMenu} />
          <NavItem to="/applications" icon={<BriefcaseBusiness size={18} />} label="Candidaturas" onClick={closeMenu} />
          <NavItem to="/companies" icon={<Building size={18} />} label="Empresas" onClick={closeMenu} />
          <NavItem to="/portals" icon={<Globe size={18} />} label="Portales" onClick={closeMenu} />
          <NavItem to="/reminders" icon={<Bell size={18} />} label="Recordatorios" onClick={closeMenu} />
          <NavItem to="/documents" icon={<FileText size={18} />} label="Mis archivos" onClick={closeMenu} />
        </nav>

        <div className="absolute bottom-5 left-5 right-5">
          <div className="flex items-center gap-3 rounded-md bg-stone-50 px-3 py-2.5 dark:bg-stone-800">
            <span className="grid size-8 place-items-center rounded-full bg-ink text-white dark:bg-stone-600">
              <User size={14} />
            </span>
            <span className="flex-1 truncate text-sm font-medium">{user?.name ?? 'Usuario'}</span>
            <button onClick={logout} className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-stone-200 dark:hover:bg-stone-700" title="Cerrar sesion">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-stone-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-stone-800 dark:bg-stone-950/90 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <button onClick={() => setMenuOpen(true)} className="grid size-10 shrink-0 place-items-center rounded-md border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-800 lg:hidden" title="Menu">
              <Menu size={18} />
            </button>

            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 text-stone-400" size={18} />
              <input
                className="h-10 w-full rounded-md border border-stone-200 bg-stone-50 pl-10 pr-3 text-sm outline-none focus:border-mint dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                placeholder="Buscar empresa, puesto o ciudad"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <button
              onClick={() => setDark(!dark)}
              className="grid size-10 shrink-0 place-items-center rounded-md border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-800"
              title="Tema oscuro"
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button onClick={logout} className="grid size-10 shrink-0 place-items-center rounded-md border border-stone-200 bg-white dark:border-stone-700 dark:bg-stone-800 lg:hidden" title="Cerrar sesion">
              <LogOut size={18} />
            </button>

            <NavLink to="/applications" className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md bg-ink px-3 text-sm font-medium text-white dark:bg-mint lg:px-4">
              <Plus size={18} />
              <span className="hidden sm:inline">Nueva</span>
            </NavLink>
          </div>
        </header>

        <div className="p-4 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

function NavItem({ to, icon, label, onClick }) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      onClick={onClick}
      className={({ isActive }) =>
        `flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium ${
          isActive ? 'bg-stone-100 text-ink dark:bg-stone-800 dark:text-stone-100' : 'text-stone-500 hover:bg-stone-50 dark:text-stone-400 dark:hover:bg-stone-800'
        }`
      }
    >
      {icon}
      {label}
    </NavLink>
  );
}
