import { Bell, BellOff, CalendarDays, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import { useToast } from '../ui/Toast.jsx';

export default function Reminders() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [remindAt, setRemindAt] = useState('');
  const [applicationId, setApplicationId] = useState('');
  const [apps, setApps] = useState([]);

  function load() {
    setLoading(true);
    Promise.all([api.reminders(), api.applications()])
      .then(([rem, apps]) => {
        setItems(rem.data ?? []);
        setApps(apps.data ?? []);
      })
      .catch((err) => addToast(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!title || !remindAt || !applicationId) return;
    try {
      await api.createReminder({ title, remind_at: remindAt, application_id: Number(applicationId) });
      addToast('Recordatorio creado', 'success');
      setTitle('');
      setRemindAt('');
      setApplicationId('');
      load();
    } catch (err) {
      addToast(err.message);
    }
  }

  async function handleComplete(id) {
    try {
      await api.completeReminder(id);
      addToast('Recordatorio completado', 'success');
      load();
    } catch (err) {
      addToast(err.message);
    }
  }

  const pending = items.filter((r) => !r.completed);
  const completed = items.filter((r) => r.completed);

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <section className="space-y-4">
        <div>
          <h1 className="text-2xl font-semibold">Recordatorios</h1>
          <p className="text-sm text-stone-500">Seguimiento de candidaturas pendientes.</p>
        </div>

        {loading ? (
          <div className="animate-pulse space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-20 rounded-md bg-stone-200 dark:bg-stone-800" />)}
          </div>
        ) : pending.length === 0 && completed.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-md border border-stone-200 bg-white py-12 text-center dark:border-stone-800 dark:bg-stone-900">
            <BellOff className="text-stone-300 dark:text-stone-600" size={40} />
            <p className="text-sm text-stone-500">No hay recordatorios</p>
            <p className="text-xs text-stone-400">Crea uno desde el formulario lateral</p>
          </div>
        ) : (
          <>
            {pending.length > 0 ? (
              <div className="space-y-3">
                <h2 className="font-semibold text-stone-700 dark:text-stone-300">Pendientes ({pending.length})</h2>
                {pending.map((r) => (
                  <div key={r.id} className="flex flex-col gap-3 rounded-md border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900 sm:flex-row sm:items-start">
                    <div className="flex items-start gap-4 flex-1 min-w-0">
                      <Bell className="mt-0.5 shrink-0 text-amber-600" size={18} />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{r.title}</p>
                        <p className="mt-0.5 text-sm text-stone-500">{r.company_name} - {r.position}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-400">
                          <CalendarDays size={13} />
                          {r.remind_at}
                        </p>
                      </div>
                    </div>
                    <button onClick={() => handleComplete(r.id)} className="w-full rounded-md bg-mint/10 px-3 py-2 text-xs font-medium text-mint hover:bg-mint/20 sm:w-auto sm:py-1.5">Completar</button>
                  </div>
                ))}
              </div>
            ) : null}

            {completed.length > 0 ? (
              <div className="space-y-3">
                <h2 className="font-semibold text-stone-500 dark:text-stone-500">Completados ({completed.length})</h2>
                {completed.map((r) => (
                  <div key={r.id} className="flex items-start gap-4 rounded-md border border-stone-200 bg-white p-4 opacity-60 dark:border-stone-800 dark:bg-stone-900">
                    <BellOff className="mt-0.5 shrink-0 text-stone-400" size={18} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium line-through">{r.title}</p>
                      <p className="mt-0.5 text-sm text-stone-400">{r.company_name} - {r.position}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </>
        )}
      </section>

      <aside className="rounded-md border border-stone-200 bg-white p-5 h-fit dark:border-stone-800 dark:bg-stone-900">
        <h2 className="font-semibold">Nuevo recordatorio</h2>
        <form className="mt-5 space-y-4" onSubmit={handleCreate}>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-stone-700 dark:text-stone-300">Titulo</span>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Llamar a RRHH" required />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-stone-700 dark:text-stone-300">Fecha</span>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute left-3 top-2.5 text-stone-400" size={17} />
              <input className="input pl-9" type="date" value={remindAt} onChange={(e) => setRemindAt(e.target.value)} required />
            </div>
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-stone-700 dark:text-stone-300">Candidatura</span>
            <select className="input" value={applicationId} onChange={(e) => setApplicationId(e.target.value)} required>
              <option value="">Seleccionar...</option>
              {apps.map((a) => <option key={a.id} value={a.id}>{a.company_name} - {a.position}</option>)}
            </select>
          </label>
          <button className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink text-sm font-medium text-white dark:bg-mint">
            <Plus size={17} />
            Crear recordatorio
          </button>
        </form>
      </aside>
    </div>
  );
}
