import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarDays, Filter, Save, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { demoApplications, statuses } from '../data/demo.js';

const schema = z.object({
  company: z.string().min(2),
  position: z.string().min(2),
  applied_at: z.string().min(1),
  status: z.string().min(1),
  portal: z.string().optional(),
  location: z.string().optional(),
  work_mode: z.string().optional(),
  salary: z.string().optional(),
  contact_name: z.string().optional(),
  contact_email: z.string().email().optional().or(z.literal('')),
  notes: z.string().optional(),
});

export default function Applications() {
  const [items, setItems] = useState(demoApplications);
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      company: '',
      position: '',
      applied_at: new Date().toISOString().slice(0, 10),
      status: 'Presentada',
      portal: 'LinkedIn',
      work_mode: 'Remoto',
    },
  });

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesStatus = status ? item.status === status : true;
      const text = `${item.company_name} ${item.position} ${item.location}`.toLowerCase();
      return matchesStatus && text.includes(query.toLowerCase());
    });
  }, [items, query, status]);

  function onSubmit(data) {
    const finished = ['Rechazada', 'Contratado'].includes(data.status) ? new Date().toISOString().slice(0, 10) : null;
    setItems((current) => [
      {
        id: Date.now(),
        company_name: data.company,
        position: data.position,
        status: data.status,
        applied_at: data.applied_at,
        updated_at: new Date().toISOString(),
        finished_at: finished,
        portal: data.portal,
        location: data.location,
        work_mode: data.work_mode,
      },
      ...current,
    ]);
    reset();
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Candidaturas</h1>
            <p className="text-sm text-stone-500">Gestiona estados, fechas, portal y seguimiento.</p>
          </div>
          <div className="flex gap-2">
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3 top-2.5 text-stone-400" size={17} />
              <select className="h-10 rounded-md border border-stone-200 bg-white pl-9 pr-8 text-sm" value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="">Todos</option>
                {statuses.map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
            <input className="h-10 rounded-md border border-stone-200 bg-white px-3 text-sm outline-none focus:border-mint" placeholder="Buscar" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
        </div>

        <div className="overflow-hidden rounded-md border border-stone-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-stone-50 text-stone-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Empresa</th>
                  <th className="px-4 py-3 font-medium">Puesto</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Fecha envio</th>
                  <th className="px-4 py-3 font-medium">Finalizacion</th>
                  <th className="px-4 py-3 font-medium">Portal</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} className="border-t border-stone-100">
                    <td className="px-4 py-4 font-medium">{item.company_name}</td>
                    <td className="px-4 py-4 text-stone-600">{item.position}</td>
                    <td className="px-4 py-4"><StatusBadge status={item.status} /></td>
                    <td className="px-4 py-4 text-stone-600">{item.applied_at}</td>
                    <td className="px-4 py-4 text-stone-600">{item.finished_at ?? '-'}</td>
                    <td className="px-4 py-4 text-stone-600">{item.portal}</td>
                    <td className="px-4 py-4 text-right">
                      <button className="grid size-9 place-items-center rounded-md text-stone-500 hover:bg-rose-50 hover:text-rose-700" title="Eliminar" onClick={() => setItems((current) => current.filter((row) => row.id !== item.id))}>
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <aside className="rounded-md border border-stone-200 bg-white p-5">
        <h2 className="font-semibold">Nueva candidatura</h2>
        <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Field label="Empresa" error={formState.errors.company?.message}>
            <input {...register('company')} className="input" placeholder="Google" />
          </Field>
          <Field label="Puesto" error={formState.errors.position?.message}>
            <input {...register('position')} className="input" placeholder="Frontend Developer" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Fecha" error={formState.errors.applied_at?.message}>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3 top-2.5 text-stone-400" size={17} />
                <input {...register('applied_at')} type="date" className="input pl-9" />
              </div>
            </Field>
            <Field label="Estado">
              <select {...register('status')} className="input">
                {statuses.map((option) => <option key={option}>{option}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Portal"><input {...register('portal')} className="input" /></Field>
            <Field label="Modalidad"><input {...register('work_mode')} className="input" /></Field>
          </div>
          <Field label="Ciudad"><input {...register('location')} className="input" placeholder="Madrid" /></Field>
          <Field label="Salario"><input {...register('salary')} className="input" placeholder="42K" /></Field>
          <Field label="Contacto"><input {...register('contact_name')} className="input" placeholder="RRHH" /></Field>
          <Field label="Email RRHH" error={formState.errors.contact_email?.message}>
            <input {...register('contact_email')} className="input" placeholder="rrhh@empresa.com" />
          </Field>
          <Field label="Notas"><textarea {...register('notes')} className="input min-h-24 resize-y" /></Field>
          <button className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink text-sm font-medium text-white">
            <Save size={17} />
            Guardar candidatura
          </button>
        </form>
      </aside>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-stone-700">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-rose-600">{error}</span> : null}
    </label>
  );
}

function StatusBadge({ status }) {
  const classes = {
    Presentada: 'bg-sky-50 text-sky-700',
    'En proceso': 'bg-emerald-50 text-emerald-700',
    Entrevista: 'bg-amber-50 text-amber-700',
    'Sin respuesta': 'bg-stone-100 text-stone-700',
    Rechazada: 'bg-rose-50 text-rose-700',
    Contratado: 'bg-mint/10 text-mint',
  };

  return <span className={`rounded-md px-2 py-1 text-xs font-medium ${classes[status]}`}>{status}</span>;
}

