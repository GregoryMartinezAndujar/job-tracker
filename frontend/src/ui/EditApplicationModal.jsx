import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarDays } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const statuses = ['Pendiente postular', 'Presentada', 'En proceso', 'Entrevista', 'Sin respuesta', 'Rechazada', 'Contratado'];
const portals = ['LinkedIn', 'InfoJobs', 'Indeed', 'Empresa', 'Tecnoempleo', 'Glassdoor'];

const schema = z.object({
  company: z.string().min(2),
  position: z.string().min(2),
  applied_at: z.string().min(1),
  status: z.string().min(1),
  portal: z.string().optional(),
  offer_url: z.string().optional(),
  location: z.string().optional(),
  work_mode: z.string().optional(),
  salary: z.string().optional(),
  contact_name: z.string().optional(),
  contact_email: z.string().email().optional().or(z.literal('')),
  notes: z.string().optional(),
});

export default function EditApplicationModal({ open, onClose, item, onSave }) {
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    values: {
      company: item?.company_name ?? '',
      position: item?.position ?? '',
      applied_at: item?.applied_at ?? '',
      status: item?.status ?? 'Presentada',
      portal: item?.portal ?? '',
      offer_url: item?.offer_url ?? '',
      location: item?.location ?? '',
      work_mode: item?.work_mode ?? '',
      salary: item?.salary ?? '',
      contact_name: item?.contact_name ?? '',
      contact_email: item?.contact_email ?? '',
      notes: item?.notes ?? '',
    },
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-md border border-stone-200 bg-white p-6 shadow-lg sm:rounded-md dark:border-stone-800 dark:bg-stone-900" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Editar candidatura</h2>
          <button onClick={onClose} className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"><span className="text-lg">✕</span></button>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit(onSave)}>
          <Field label="Empresa" error={formState.errors.company?.message}>
            <input {...register('company')} className="input" />
          </Field>
          <Field label="Puesto" error={formState.errors.position?.message}>
            <input {...register('position')} className="input" />
          </Field>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Fecha" error={formState.errors.applied_at?.message}>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3 top-2.5 text-stone-400" size={17} />
                <input {...register('applied_at')} type="date" className="input pl-9" />
              </div>
            </Field>
            <Field label="Estado">
              <select {...register('status')} className="input">
                {statuses.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Portal">
              <input {...register('portal')} list="portals" className="input" />
              <datalist id="portals">{portals.map((p) => <option key={p} value={p} />)}</datalist>
            </Field>
            <Field label="Modalidad"><input {...register('work_mode')} className="input" placeholder="Remoto / Hibrido / Presencial" /></Field>
          </div>
          <Field label="Link oferta"><input {...register('offer_url')} className="input" placeholder="https://linkedin.com/jobs/..." /></Field>
          <Field label="Ciudad"><input {...register('location')} className="input" /></Field>
          <Field label="Salario"><input {...register('salary')} className="input" /></Field>
          <Field label="Contacto"><input {...register('contact_name')} className="input" /></Field>
          <Field label="Email RRHH" error={formState.errors.contact_email?.message}>
            <input {...register('contact_email')} className="input" />
          </Field>
          <Field label="Notas"><textarea {...register('notes')} className="input min-h-24 resize-y" /></Field>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="h-10 rounded-md border border-stone-200 px-4 text-sm font-medium text-stone-600 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-400 dark:hover:bg-stone-800">Cancelar</button>
            <button className="h-10 rounded-md bg-ink px-4 text-sm font-medium text-white dark:bg-mint">Guardar cambios</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-stone-700 dark:text-stone-300">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-rose-600">{error}</span> : null}
    </label>
  );
}
