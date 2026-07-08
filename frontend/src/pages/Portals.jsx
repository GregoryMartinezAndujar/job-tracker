import { ExternalLink, Globe, Plus, Pencil, Save, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../services/api.js';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import { useToast } from '../ui/Toast.jsx';

export default function Portals() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState({ name: '', url: '', notes: '' });

  function load() {
    setLoading(true);
    api.portals().then((res) => setItems(res.data ?? [])).catch((err) => addToast(err.message)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openCreate() {
    setForm({ name: '', url: 'https://', notes: '' });
    setCreating(true);
    setEditing(null);
  }

  function openEdit(item) {
    setForm({ name: item.name, url: item.url, notes: item.notes ?? '' });
    setEditing(item);
    setCreating(false);
  }

  function cancelForm() {
    setCreating(false);
    setEditing(null);
  }

  async function handleSave() {
    if (!form.name.trim() || !form.url.trim()) return;
    try {
      if (creating) {
        await api.createPortal(form);
        addToast('Portal creado', 'success');
      } else {
        await api.updatePortal(editing.id, form);
        addToast('Portal actualizado', 'success');
      }
      cancelForm();
      load();
    } catch (err) {
      addToast(err.message);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await api.deletePortal(deleting.id);
      addToast('Portal eliminado', 'success');
      setDeleting(null);
      load();
    } catch (err) {
      addToast(err.message);
    }
  }

  const showForm = creating || editing;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Portales de empleo</h1>
          <p className="text-sm text-stone-500">Acceso rápido a tus portales de búsqueda de empleo.</p>
        </div>
        {!showForm ? (
          <button onClick={openCreate} className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-white dark:bg-mint">
            <Plus size={17} /> Añadir portal
          </button>
        ) : null}
      </div>

      {showForm ? (
        <div className="rounded-md border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">{creating ? 'Nuevo portal' : 'Editar portal'}</h2>
            <button onClick={cancelForm} className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"><X size={17} /></button>
          </div>
          <div className="space-y-4">
            <Field label="Nombre">
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="LinkedIn" />
            </Field>
            <Field label="URL">
              <input className="input" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="https://linkedin.com/jobs" />
            </Field>
            <Field label="Notas">
              <textarea className="input min-h-20 resize-y" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Buscar ofertas de React" />
            </Field>
            <button onClick={handleSave} className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-white dark:bg-mint">
              <Save size={16} /> {creating ? 'Crear portal' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      ) : null}

      {loading ? (
        <div className="animate-pulse space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-16 rounded-md bg-stone-200 dark:bg-stone-800" />)}</div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-md border border-stone-200 bg-white py-12 text-center dark:border-stone-800 dark:bg-stone-900">
          <Globe className="text-stone-300 dark:text-stone-600" size={40} />
          <p className="text-sm text-stone-500">No hay portales guardados</p>
          <p className="text-xs text-stone-400">Añade LinkedIn, InfoJobs, Indeed y otros</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-md border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-stone-500 dark:bg-stone-800 dark:text-stone-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Portal</th>
                  <th className="px-5 py-3 font-medium">URL</th>
                  <th className="px-5 py-3 font-medium">Notas</th>
                  <th className="px-5 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-t border-stone-100 dark:border-stone-800">
                    <td className="px-5 py-4 font-medium">
                      <span className="flex items-center gap-2">
                        <Globe size={16} className="text-stone-400" /> {item.name}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-mint hover:text-mint/80">
                        <ExternalLink size={14} /> {item.url.replace(/^https?:\/\//, '')}
                      </a>
                    </td>
                    <td className="px-5 py-4 text-stone-600 dark:text-stone-400">{item.notes ?? '—'}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => openEdit(item)} className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800" title="Editar"><Pencil size={16} /></button>
                        <button onClick={() => setDeleting(item)} className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-rose-50 hover:text-rose-700" title="Eliminar"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-stone-100 sm:hidden dark:divide-stone-800">
            {items.map((item) => (
              <div key={item.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <a href={item.url} target="_blank" rel="noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-xs text-mint">{item.url.replace(/^https?:\/\//, '')} <ExternalLink size={12} /></a>
                    {item.notes ? <p className="mt-1 text-xs text-stone-500">{item.notes}</p> : null}
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={() => openEdit(item)} className="grid size-7 place-items-center rounded-md text-stone-400 hover:bg-stone-100"><Pencil size={14} /></button>
                    <button onClick={() => setDeleting(item)} className="grid size-7 place-items-center rounded-md text-stone-400 hover:bg-rose-50 hover:text-rose-700"><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} onConfirm={handleDelete}
        title="Eliminar portal" message={`¿Eliminar ${deleting?.name ?? ''}?`} />
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-stone-700 dark:text-stone-300">{label}</span>
      {children}
    </label>
  );
}
