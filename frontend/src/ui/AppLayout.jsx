import { BriefcaseBusiness, LayoutDashboard, Moon, Plus, Search } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-stone-50 text-ink">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-stone-200 bg-white p-5 lg:block">
        <div className="flex items-center gap-3 text-lg font-semibold">
          <span className="grid size-10 place-items-center rounded-md bg-mint text-white">
            <BriefcaseBusiness size={20} />
          </span>
          Job Tracker
        </div>
        <nav className="mt-8 space-y-2">
          <NavItem to="/" icon={<LayoutDashboard size={18} />} label="Panel" />
          <NavItem to="/applications" icon={<BriefcaseBusiness size={18} />} label="Candidaturas" />
        </nav>
      </aside>

      <main className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-stone-200 bg-white/90 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 text-stone-400" size={18} />
              <input className="h-10 w-full rounded-md border border-stone-200 bg-stone-50 pl-10 pr-3 text-sm outline-none focus:border-mint" placeholder="Buscar empresa, puesto o ciudad" />
            </div>
            <button className="grid size-10 place-items-center rounded-md border border-stone-200 bg-white" title="Tema oscuro">
              <Moon size={18} />
            </button>
            <NavLink to="/applications" className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-white">
              <Plus size={18} />
              Nueva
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

function NavItem({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium ${isActive ? 'bg-stone-100 text-ink' : 'text-stone-500 hover:bg-stone-50'}`
      }
    >
      {icon}
      {label}
    </NavLink>
  );
}

