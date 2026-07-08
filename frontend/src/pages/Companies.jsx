import { Building, ExternalLink, Globe, Pencil, Plus, Save, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api.js';
import { useToast } from '../ui/Toast.jsx';

export default function Companies() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', website: '', career_page_url: '', notes: '' });

  function load() {
    setLoading(true);
    api.companies().then((res) => setItems(res.data ?? [])).catch((err) => addToast(err.message)).finally(() => setLoading(false));
  }

  useEffect(load, []);

  function openCreate() {
    setForm({ name: '', website: '', career_page_url: '', notes: '' });
    setCreating(true);
  }

  function openEdit(item) {
    setForm({ name: item.name, website: item.website ?? '', career_page_url: item.career_page_url ?? '', notes: item.notes ?? '' });
    setEditing(item);
  }

  async function handleSave() {
    if (!form.name.trim()) return;
    try {
      if (creating) {
        await api.createCompany(form);
        addToast('Empresa creada', 'success');
      } else {
        await api.updateCompany(editing.id, form);
        addToast('Empresa actualizada', 'success');
      }
      setCreating(false);
      setEditing(null);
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
          <h1 className="text-2xl font-semibold">Empresas</h1>
          <p className="text-sm text-stone-500">Gestiona empresas y sus páginas de empleo.</p>
        </div>
        {!showForm ? (
          <button onClick={openCreate} className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-white dark:bg-mint">
            <Plus size={17} />
            Añadir empresa
          </button>
        ) : null}
      </div>

      {showForm ? (
        <div className="rounded-md border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">{creating ? 'Nueva empresa' : 'Editar empresa'}</h2>
            <button onClick={() => { setCreating(false); setEditing(null); }} className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"><X size={17} /></button>
          </div>
          <div className="space-y-4">
            <Field label="Nombre">
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Google" />
            </Field>
            <Field label="Web">
              <input className="input" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="https://google.com" />
            </Field>
            <Field label="Trabaja con nosotros">
              <input className="input" value={form.career_page_url} onChange={(e) => setForm({ ...form, career_page_url: e.target.value })} placeholder="https://careers.google.com" />
            </Field>
            <Field label="Notas">
              <textarea className="input min-h-20 resize-y" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </Field>
            <button onClick={handleSave} className="inline-flex h-10 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-white dark:bg-mint">
              <Save size={16} />
              {creating ? 'Crear empresa' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      ) : null}

      {loading ? (
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-16 rounded-md bg-stone-200 dark:bg-stone-800" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-md border border-stone-200 bg-white py-12 text-center dark:border-stone-800 dark:bg-stone-900">
          <Building className="text-stone-300 dark:text-stone-600" size={40} />
          <p className="text-sm text-stone-500">No hay empresas</p>
          <p className="text-xs text-stone-400">Las empresas se crean automáticamente al añadir candidaturas</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-md border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-stone-500 dark:bg-stone-800 dark:text-stone-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Empresa</th>
                  <th className="px-5 py-3 font-medium">Web</th>
                  <th className="px-5 py-3 font-medium">Trabaja con nosotros</th>
                  <th className="px-5 py-3 font-medium">Candidaturas</th>
                  <th className="px-5 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-t border-stone-100 dark:border-stone-800">
                    <td className="px-5 py-4 font-medium">{item.name}</td>
                    <td className="px-5 py-4">
                      {item.website ? (
                        <a href={item.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-stone-600 hover:text-mint dark:text-stone-400">
                          <Globe size={14} /> {item.website.replace(/^https?:\/\//, '')}
                        </a>
                      ) : <span className="text-stone-400">—</span>}
                    </td>
                    <td className="px-5 py-4">
                      {item.career_page_url ? (
                        <a href={item.career_page_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-mint hover:text-mint/80">
                          <ExternalLink size={14} /> {item.career_page_url.replace(/^https?:\/\//, '')}
                        </a>
                      ) : <span className="text-stone-400">—</span>}
                    </td>
                    <td className="px-5 py-4 text-stone-600 dark:text-stone-400">
                      <Link to="/applications" className="hover:text-mint">{item.applications_count}</Link>
                    </td>
                    <td className="px-5 py-4">
                      <button onClick={() => openEdit(item)} className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800" title="Editar"><Pencil size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-stone-100 sm:hidden dark:divide-stone-800">
            {items.map((item) => (
              <div key={item.id} className="p-4">
                <p className="font-medium">{item.name}</p>
                <div className="mt-1 space-y-1 text-xs text-stone-500">
                  {item.website ? <div><Globe size={12} className="inline mr-1" />{item.website}</div> : null}
                  {item.career_page_url ? (
                    <div><ExternalLink size={12} className="inline mr-1 text-mint" />
                      <a href={item.career_page_url} target="_blank" rel="noreferrer" className="text-mint">Trabaja con nosotros</a>
                    </div>
                  ) : null}
                  <div>{item.applications_count} candidatura(s)</div>
                </div>
                <button onClick={() => openEdit(item)} className="mt-2 grid size-7 place-items-center rounded-md text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"><Pencil size={14} /></button>
              </div>
            ))}
          </div>
        </div>
      )}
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
