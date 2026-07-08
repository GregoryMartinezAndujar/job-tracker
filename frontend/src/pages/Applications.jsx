import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarDays, CheckCircle2, Download, ExternalLink, Eye, FileText, Filter, Loader, Minus, Pencil, RefreshCw, Save, Trash2, Upload, XCircle, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { api, uploadDocument } from '../services/api.js';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import EditApplicationModal from '../ui/EditApplicationModal.jsx';
import { useToast } from '../ui/Toast.jsx';
import { useSearch } from '../ui/SearchContext.jsx';

const statuses = ['Pendiente postular', 'Presentada', 'En proceso', 'Entrevista', 'Sin respuesta', 'Rechazada', 'Contratado'];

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

export default function Applications() {
  const { addToast } = useToast();
  const { search, setSearch } = useSearch();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState(search);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [detail, setDetail] = useState(null);
  const [checkingId, setCheckingId] = useState(null);
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      company: '',
      position: '',
      applied_at: new Date().toISOString().slice(0, 10),
      status: 'Presentada',
      portal: 'LinkedIn',
      offer_url: '',
      work_mode: 'Remoto',
    },
  });

  function load() {
    setLoading(true);
    api.applications().then((res) => setItems(res.data ?? [])).catch((err) => addToast(err.message)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  const filtered = items.filter((item) => {
    const matchesStatus = status ? item.status === status : true;
    const text = `${item.company_name} ${item.position} ${item.location ?? ''}`.toLowerCase();
    return matchesStatus && text.includes(query.toLowerCase());
  });

  async function onSubmit(data) {
    try {
      await api.createApplication(data);
      addToast('Candidatura creada', 'success');
      load();
      reset();
    } catch (err) {
      addToast(err.message);
    }
  }

  async function handleEdit(data) {
    try {
      await api.updateApplication(editing.id, data);
      addToast('Candidatura actualizada', 'success');
      setEditing(null);
      load();
    } catch (err) {
      addToast(err.message);
    }
  }

  async function handleCheckLink(id) {
    setCheckingId(id);
    try {
      const res = await api.checkLink(id);
      addToast(res.link_active ? 'Enlace activo' : 'Enlace caido', res.link_active ? 'success' : 'error');
      if (detail?.id === id) {
        setDetail({ ...detail, link_active: res.link_active ? 1 : 0, link_checked_at: res.link_checked_at });
      }
      load();
    } catch (err) {
      addToast(err.message);
    } finally {
      setCheckingId(null);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await api.deleteApplication(deleting.id);
      addToast('Candidatura eliminada', 'success');
      setDeleting(null);
      load();
    } catch (err) {
      addToast(err.message);
    }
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
              <select className="h-10 rounded-md border border-stone-200 bg-white pl-9 pr-8 text-sm dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">Todos</option>
                {statuses.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <input className="h-10 rounded-md border border-stone-200 bg-white px-3 text-sm outline-none focus:border-mint dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100" placeholder="Buscar" value={query} onChange={(e) => { setQuery(e.target.value); setSearch(e.target.value); }} />
          </div>
        </div>

        <div className="overflow-hidden rounded-md border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
          {loading ? (
            <TableSkeleton />
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-5 py-12 text-center">
              <BriefcaseIcon />
              <p className="text-sm text-stone-500">No hay candidaturas</p>
              <p className="text-xs text-stone-400">Crea una nueva usando el formulario lateral</p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full min-w-[820px] text-left text-sm">
                  <thead className="bg-stone-50 text-stone-500 dark:bg-stone-800 dark:text-stone-400">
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
                      <tr key={item.id} className="border-t border-stone-100 dark:border-stone-800">
                        <td className="px-4 py-4 font-medium">{item.company_name}</td>
                        <td className="px-4 py-4 text-stone-600 dark:text-stone-400">{item.position}</td>
                        <td className="px-4 py-4"><StatusBadge status={item.status} /></td>
                        <td className="px-4 py-4 text-stone-600 dark:text-stone-400">{item.applied_at}</td>
                        <td className="px-4 py-4 text-stone-600 dark:text-stone-400">{item.finished_at ?? '-'}</td>
                        <td className="px-4 py-4 text-stone-600 dark:text-stone-400">{item.portal}</td>
                        <td className="px-4 py-4">
                          <div className="flex justify-end gap-1">
                            {item.offer_url ? (
                              <div className="flex items-center gap-0.5">
                                <a href={item.offer_url} target="_blank" rel="noreferrer" className="grid size-8 place-items-center rounded-md text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-900/20" title="Abrir oferta"><ExternalLink size={16} /></a>
                                <LinkStatus linkActive={item.link_active} />
                              </div>
                            ) : null}
                            <button className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800" title="Ver detalle" onClick={() => setDetail(item)}><Eye size={16} /></button>
                            <button className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800" title="Editar" onClick={() => setEditing(item)}><Pencil size={16} /></button>
                            <button className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-900/20" title="Eliminar" onClick={() => setDeleting(item)}><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="divide-y divide-stone-100 sm:hidden dark:divide-stone-800">
                {filtered.map((item) => (
                  <div key={item.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{item.company_name}</p>
                        <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-400">{item.position}</p>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500 dark:text-stone-500">
                      <span>{item.applied_at}</span>
                      {item.finished_at ? <span>Fin: {item.finished_at}</span> : null}
                      {item.portal ? <span>{item.portal}</span> : null}
                      {item.location ? <span>{item.location}</span> : null}
                    </div>
                    <div className="mt-3 flex gap-2">
                      {item.offer_url ? (
                        <div className="flex items-center gap-0.5">
                          <a href={item.offer_url} target="_blank" rel="noreferrer" className="grid size-9 place-items-center rounded-md text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-900/20" title="Abrir oferta"><ExternalLink size={17} /></a>
                          <LinkStatus linkActive={item.link_active} />
                        </div>
                      ) : null}
                      <button className="grid size-9 place-items-center rounded-md text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800" title="Ver detalle" onClick={() => setDetail(item)}><Eye size={17} /></button>
                      <button className="grid size-9 place-items-center rounded-md text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800" title="Editar" onClick={() => setEditing(item)}><Pencil size={17} /></button>
                      <button className="grid size-9 place-items-center rounded-md text-stone-400 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-900/20" title="Eliminar" onClick={() => setDeleting(item)}><Trash2 size={17} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <aside className="rounded-md border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <h2 className="font-semibold">Nueva candidatura</h2>
        <form className="mt-5 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <Field label="Empresa" error={formState.errors.company?.message}>
            <input {...register('company')} className="input" placeholder="Google" />
          </Field>
          <Field label="Puesto" error={formState.errors.position?.message}>
            <input {...register('position')} className="input" placeholder="Frontend Developer" />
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
            <Field label="Portal"><input {...register('portal')} className="input" /></Field>
            <Field label="Modalidad"><input {...register('work_mode')} className="input" /></Field>
          </div>
          <Field label="Link oferta"><input {...register('offer_url')} className="input" placeholder="https://linkedin.com/jobs/..." /></Field>
          <Field label="Ciudad"><input {...register('location')} className="input" placeholder="Madrid" /></Field>
          <Field label="Salario"><input {...register('salary')} className="input" placeholder="42K" /></Field>
          <Field label="Contacto"><input {...register('contact_name')} className="input" placeholder="RRHH" /></Field>
          <Field label="Email RRHH" error={formState.errors.contact_email?.message}>
            <input {...register('contact_email')} className="input" placeholder="rrhh@empresa.com" />
          </Field>
          <Field label="Notas"><textarea {...register('notes')} className="input min-h-24 resize-y" /></Field>
          <button className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-ink text-sm font-medium text-white dark:bg-mint">
            <Save size={17} />
            Guardar candidatura
          </button>
        </form>
      </aside>

      <EditApplicationModal open={!!editing} onClose={() => setEditing(null)} item={editing} onSave={handleEdit} />
      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} onConfirm={handleDelete} title="Eliminar candidatura" message={`¿Eliminar la candidatura en ${deleting?.company_name ?? ''}? Esta accion no se puede deshacer.`} />
      <DetailModal detail={detail} onClose={() => setDetail(null)} checkingId={checkingId} onCheckLink={handleCheckLink} />
    </div>
  );
}

function DetailModal({ detail, onClose, checkingId, onCheckLink }) {
  const { addToast } = useToast();
  const [files, setFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState('');
  const [fileInput, setFileInput] = useState(null);

  useEffect(() => {
    if (!detail) return;
    setLoadingFiles(true);
    api.getDocuments(detail.id).then((res) => setFiles(res.data ?? [])).catch((err) => addToast(err.message)).finally(() => setLoadingFiles(false));
  }, [detail?.id]);

  function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
      setFileInput(file);
    }
  }

  async function handleUpload() {
    if (!fileInput || !detail) return;
    setUploading(true);
    try {
      await uploadDocument(detail.id, fileInput, fileName);
      addToast('Archivo subido', 'success');
      setFileInput(null);
      setFileName('');
      const res = await api.getDocuments(detail.id);
      setFiles(res.data ?? []);
    } catch (err) {
      addToast(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleDeleteDoc(docId) {
    try {
      await api.deleteDocument(docId);
      addToast('Archivo eliminado', 'success');
      setFiles((prev) => prev.filter((f) => f.id !== docId));
    } catch (err) {
      addToast(err.message);
    }
  }

  if (!detail) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-md border border-stone-200 bg-white p-6 shadow-lg sm:rounded-md dark:border-stone-800 dark:bg-stone-900" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{detail.company_name}</h2>
          <button onClick={onClose} className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"><X size={17} /></button>
        </div>

        <dl className="space-y-3 text-sm">
          <Row label="Puesto" value={detail.position} />
          <Row label="Estado" value={<StatusBadge status={detail.status} />} />
          <Row label="Fecha envio" value={detail.applied_at} />
          <Row label="Finalizacion" value={detail.finished_at ?? '-'} />
          <Row label="Portal" value={detail.portal ?? '-'} />
          {detail.offer_url ? (
            <Row
              label="Link"
              value={
                <div className="flex items-center gap-2 justify-end">
                  <a href={detail.offer_url} target="_blank" rel="noreferrer" className="text-mint hover:underline truncate">{detail.offer_url}</a>
                  {detail.link_active === 1 ? <CheckCircle2 size={15} className="shrink-0 text-emerald-600" title="Activo" /> : detail.link_active === 0 ? <XCircle size={15} className="shrink-0 text-rose-600" title="Caido" /> : <Minus size={15} className="shrink-0 text-stone-400" title="Sin verificar" />}
                </div>
              }
            />
          ) : null}
          {detail.link_checked_at ? <Row label="Verificado" value={detail.link_checked_at} /> : null}
          {detail.offer_url ? (
            <div className="flex justify-end pt-1">
              <button
                onClick={() => onCheckLink(detail.id)}
                disabled={checkingId === detail.id}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-stone-200 px-3 text-xs font-medium text-stone-600 hover:bg-stone-50 disabled:opacity-50 dark:border-stone-700 dark:text-stone-400 dark:hover:bg-stone-800"
              >
                {checkingId === detail.id ? <RefreshCw size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                Comprobar ahora
              </button>
            </div>
          ) : null}
          <Row label="Modalidad" value={detail.work_mode ?? '-'} />
          <Row label="Ciudad" value={detail.location ?? '-'} />
          <Row label="Salario" value={detail.salary ?? '-'} />
          <Row label="Contacto" value={detail.contact_name ?? '-'} />
          <Row label="Email" value={detail.contact_email ?? '-'} />
          <Row label="Notas" value={detail.notes ?? '-'} />
        </dl>

        <hr className="my-4 border-stone-200 dark:border-stone-800" />

        <h3 className="mb-3 font-semibold text-sm">Archivos adjuntos</h3>

        {loadingFiles ? (
          <div className="flex items-center gap-2 text-sm text-stone-500"><Loader size={14} className="animate-spin" /> Cargando...</div>
        ) : files.length === 0 ? (
          <p className="text-sm text-stone-400">Sin archivos</p>
        ) : (
          <div className="space-y-2">
            {files.map((f) => (
              <div key={f.id} className="flex items-center gap-3 rounded-md border border-stone-200 bg-stone-50 px-3 py-2 dark:border-stone-800 dark:bg-stone-800">
                <FileText size={16} className="shrink-0 text-stone-400" />
                <span className="flex-1 truncate text-sm">{f.filename}</span>
                <a href={`/api/documents/${f.id}/download`} target="_blank" rel="noreferrer" className="grid size-7 place-items-center rounded-md text-stone-500 hover:bg-stone-200 dark:hover:bg-stone-700" title="Descargar"><Download size={14} /></a>
                <button onClick={() => handleDeleteDoc(f.id)} className="grid size-7 place-items-center rounded-md text-stone-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-900/20" title="Eliminar"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 rounded-md border border-dashed border-stone-300 bg-stone-50 p-4 dark:border-stone-700 dark:bg-stone-800">
          <p className="text-xs font-medium text-stone-600 dark:text-stone-400">Nuevo archivo</p>
          <div className="mt-2 flex items-center gap-2">
            <input
              type="file"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
              className="block w-full text-xs text-stone-500 file:mr-2 file:rounded file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:text-white dark:file:bg-mint"
              onChange={handleFileSelect}
            />
          </div>
          {fileInput ? (
            <div className="mt-2 flex items-center gap-2">
              <input className="input h-8 min-h-0 flex-1 px-2 py-1 text-xs" placeholder="Nombre del archivo" value={fileName} onChange={(e) => setFileName(e.target.value)} />
              <button onClick={handleUpload} disabled={uploading} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-ink px-3 text-xs font-medium text-white dark:bg-mint">
                {uploading ? <Loader size={13} className="animate-spin" /> : <Upload size={13} />}
                Subir
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="shrink-0 text-stone-500">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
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

function StatusBadge({ status }) {
  const classes = {
    'Pendiente postular': 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    Presentada: 'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400',
    'En proceso': 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    Entrevista: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    'Sin respuesta': 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-400',
    Rechazada: 'bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400',
    Contratado: 'bg-mint/10 text-mint dark:bg-mint/20',
  };
  return <span className={`rounded-md px-2 py-1 text-xs font-medium ${classes[status] ?? 'bg-stone-50 text-stone-600'}`}>{status}</span>;
}

function LinkStatus({ linkActive }) {
  if (linkActive === 1) return <CheckCircle2 size={13} className="text-emerald-600" title="Activo" />;
  if (linkActive === 0) return <XCircle size={13} className="text-rose-600" title="Caido" />;
  return <Minus size={13} className="text-stone-400" title="Sin verificar" />;
}

function TableSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="bg-stone-50 px-4 py-3 dark:bg-stone-800"><Skeleton className="h-4 w-full max-w-40" /></div>
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex gap-4 border-t border-stone-100 px-4 py-4 dark:border-stone-800">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-5 w-20 rounded-md" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
      ))}
    </div>
  );
}

function Skeleton({ className }) {
  return <div className={`rounded bg-stone-200 dark:bg-stone-700 ${className}`} />;
}

function BriefcaseIcon() {
  return (
    <svg className="text-stone-300 dark:text-stone-600" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    </svg>
  );
}
