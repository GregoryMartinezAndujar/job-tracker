import { useEffect, useState } from 'react';
import { AlertTriangle, BriefcaseBusiness, CheckCircle2, Clock3, TrendingUp, XCircle } from 'lucide-react';
import { api } from '../services/api.js';
import { useToast } from '../ui/Toast.jsx';

const statusCards = [
  ['Pendientes', 'Pendiente postular', BriefcaseBusiness, 'bg-purple-50 text-purple-700'],
  ['Presentadas', 'Presentada', BriefcaseBusiness, 'bg-sky-50 text-sky-700'],
  ['En proceso', 'En proceso', TrendingUp, 'bg-emerald-50 text-emerald-700'],
  ['Entrevistas', 'Entrevista', Clock3, 'bg-amber-50 text-amber-700'],
  ['Rechazadas', 'Rechazada', XCircle, 'bg-rose-50 text-rose-700'],
  ['Contratado', 'Contratado', CheckCircle2, 'bg-mint/10 text-mint'],
];

export default function Dashboard() {
  const { addToast } = useToast();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.stats(), api.applications()])
      .then(([statsData, appsData]) => {
        setStats(statsData);
        setRecent(appsData.data?.slice(0, 5) ?? []);
      })
      .catch((err) => addToast(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardSkeleton />;

  const total = stats?.status?.reduce((sum, s) => sum + s.total, 0) ?? 0;
  const byStatus = Object.fromEntries((stats?.status ?? []).map((s) => [s.status, s.total]));
  const portals = stats?.portals ?? [];
  const maxPortal = portals.length > 0 ? Math.max(...portals.map((p) => p.total)) : 0;

  return (
    <div className="space-y-6">
      <section className="grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-md border border-stone-200 bg-white p-6">
          <p className="text-sm text-stone-500">Panel de control</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-normal">Has enviado {total} candidaturas</h1>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <Metric label="Este mes" value={stats?.this_month ?? '-'} />
            <Metric label="Tiempo medio respuesta" value={stats ? `${stats.average_response_days} d` : '-'} />
            <Metric label="Portales activos" value={portals.length} />
          </div>
        </div>
        <div className="rounded-md border border-amber-200 bg-amber-50 p-6 text-amber-950">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-1 shrink-0" size={20} />
            <div>
              <h2 className="font-semibold">Recordatorio de seguimiento</h2>
              <p className="mt-2 text-sm leading-6">Revisa tus candidaturas activas y actualiza el estado de las que han tenido movimiento.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        {statusCards.map(([label, status, Icon, color]) => (
          <div key={status} className="rounded-md border border-stone-200 bg-white p-4">
            <div className={`grid size-10 place-items-center rounded-md ${color}`}>
              <Icon size={18} />
            </div>
            <p className="mt-4 text-2xl font-semibold">{byStatus[status] ?? 0}</p>
            <p className="text-sm text-stone-500">{label}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <div className="rounded-md border border-stone-200 bg-white">
          <div className="border-b border-stone-200 px-5 py-4">
            <h2 className="font-semibold">Ultimas candidaturas</h2>
          </div>
          {recent.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-stone-400">Aun no hay candidaturas</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-50 text-stone-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Empresa</th>
                    <th className="px-5 py-3 font-medium">Puesto</th>
                    <th className="px-5 py-3 font-medium">Estado</th>
                    <th className="px-5 py-3 font-medium">Portal</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((item) => (
                    <tr key={item.id} className="border-t border-stone-100">
                      <td className="px-5 py-4 font-medium">{item.company_name}</td>
                      <td className="px-5 py-4 text-stone-600">{item.position}</td>
                      <td className="px-5 py-4"><StatusBadge status={item.status} /></td>
                      <td className="px-5 py-4 text-stone-600">{item.portal}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-md border border-stone-200 bg-white p-5">
          <h2 className="font-semibold">Portales mas efectivos</h2>
          {portals.length === 0 ? (
            <p className="mt-5 text-sm text-stone-400">Sin datos</p>
          ) : (
            <div className="mt-5 space-y-4">
              {portals.map((portal) => (
                <div key={portal.portal}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span>{portal.portal}</span>
                    <span className="text-stone-500">{portal.total}</span>
                  </div>
                  <div className="h-2 rounded-full bg-stone-100">
                    <div className="h-2 rounded-full bg-mint" style={{ width: `${(portal.total / maxPortal) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-md bg-stone-50 p-4">
      <p className="text-xl font-semibold">{value}</p>
      <p className="text-sm text-stone-500">{label}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const classes = {
    'Pendiente postular': 'bg-purple-50 text-purple-700',
    Presentada: 'bg-sky-50 text-sky-700',
    'En proceso': 'bg-emerald-50 text-emerald-700',
    Entrevista: 'bg-amber-50 text-amber-700',
    'Sin respuesta': 'bg-stone-100 text-stone-700',
    Rechazada: 'bg-rose-50 text-rose-700',
    Contratado: 'bg-mint/10 text-mint',
  };
  return <span className={`rounded-md px-2 py-1 text-xs font-medium ${classes[status] ?? 'bg-stone-50 text-stone-600'}`}>{status}</span>;
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <section className="grid gap-4 lg:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-md border border-stone-200 bg-white p-6"><Skeleton className="h-4 w-32" /><Skeleton className="mt-3 h-8 w-64" /><div className="mt-6 grid gap-3 sm:grid-cols-3"><Skeleton className="h-20" /><Skeleton className="h-20" /><Skeleton className="h-20" /></div></div>
        <div className="rounded-md border border-amber-200 bg-amber-50 p-6"><Skeleton className="h-5 w-48" /><Skeleton className="mt-3 h-12 w-full" /></div>
      </section>
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        {[1,2,3,4,5,6].map((i) => <Skeleton key={i} className="h-28" />)}
      </section>
      <section className="grid gap-4 xl:grid-cols-[1fr_360px]">
        <Skeleton className="h-64" /><Skeleton className="h-64" />
      </section>
    </div>
  );
}

function Skeleton({ className }) {
  return <div className={`rounded-md bg-stone-200 ${className}`} />;
}
