import { CheckCircle2, Download, FileText, FolderDown, Loader, Trash2, Upload, User, Briefcase, XCircle } from 'lucide-react';
import { useEffect, useState, useRef } from 'react';
import { api, uploadDocument, uploadUserFile } from '../services/api.js';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import { useToast } from '../ui/Toast.jsx';

const CATEGORIES = ['Currículums', 'Identificación', 'Certificados', 'Otros'];
const CATEGORY_COLORS = {
  Currículums: 'bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400',
  Identificación: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  Certificados: 'bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  Otros: 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-400',
};

export default function Documents() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [uploadType, setUploadType] = useState('personal');
  const [applicationId, setApplicationId] = useState('');
  const [category, setCategory] = useState('Otros');
  const [filterCategory, setFilterCategory] = useState('');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  function load() {
    setLoading(true);
    const params = filterCategory ? { category: filterCategory } : {};
    Promise.all([api.allDocuments(params), api.applications()])
      .then(([docs, appsData]) => {
        setItems(docs.data ?? []);
        setApps(appsData.data ?? []);
      })
      .catch((err) => addToast(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filterCategory]);

  function handleFileSelect(e) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setSelectedFiles((prev) => [
      ...prev,
      ...files.map((f) => ({
        file: f,
        name: f.name,
        size: f.size,
        status: 'pending',
        error: null,
      })),
    ]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function removeFile(index) {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function updateFileName(index, name) {
    setSelectedFiles((prev) => prev.map((f, i) => (i === index ? { ...f, name } : f)));
  }

  async function handleUpload() {
    if (selectedFiles.length === 0) return;
    if (uploadType === 'application' && !applicationId) return;

    setUploading(true);

    const uploadFn = uploadType === 'personal' ? uploadUserFile : uploadDocument;
    const uploadArg = uploadType === 'application' ? applicationId : null;

    const results = await Promise.allSettled(
      selectedFiles.map(async (sf, index) => {
        setSelectedFiles((prev) => prev.map((f, i) => (i === index ? { ...f, status: 'uploading' } : f)));
        try {
          if (uploadType === 'personal') {
            await uploadFn(sf.file, sf.name, category);
          } else {
            await uploadFn(uploadArg, sf.file, sf.name, category);
          }
          setSelectedFiles((prev) => prev.map((f, i) => (i === index ? { ...f, status: 'done' } : f)));
        } catch (err) {
          setSelectedFiles((prev) => prev.map((f, i) => (i === index ? { ...f, status: 'error', error: err.message } : f)));
        }
      }),
    );

    const ok = results.filter((r) => r.status === 'fulfilled').length;
    const fail = results.filter((r) => r.status === 'rejected').length;
    if (ok > 0) addToast(`${ok} archivo${ok > 1 ? 's' : ''} subido${ok > 1 ? 's' : ''}`, 'success');
    if (fail > 0) addToast(`${fail} archivo${fail > 1 ? 's' : ''} con error${fail > 1 ? 'es' : ''}`, 'error');

    const docs = await api.allDocuments(filterCategory ? { category: filterCategory } : {});
    setItems(docs.data ?? []);
    setUploading(false);
    setSelectedFiles([]);
    setApplicationId('');
  }

  function resetSelection() { setSelectedFiles([]); }

  async function handleDelete() {
    if (!deleting) return;
    try {
      await api.deleteDocument(deleting.id);
      addToast('Archivo eliminado', 'success');
      setDeleting(null);
      load();
    } catch (err) { addToast(err.message); }
  }

  const showingFiles = selectedFiles.length > 0;
  const categories = CATEGORIES;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Mis archivos</h1>
          <p className="text-sm text-stone-500">Documentos personales y adjuntos a candidaturas.</p>
        </div>
      </div>

      <div className="rounded-md border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-sm">Subir archivos</h2>
          {showingFiles ? <button onClick={resetSelection} className="text-xs text-stone-500 hover:text-stone-700">Limpiar</button> : null}
        </div>

        <div className="mt-3 flex gap-2 rounded-md bg-stone-100 p-1 dark:bg-stone-800 w-fit">
          <button className={`rounded-md px-3 py-1.5 text-xs font-medium ${uploadType === 'personal' ? 'bg-white text-ink shadow-sm dark:bg-stone-700' : 'text-stone-500'}`} onClick={() => setUploadType('personal')} disabled={uploading}>
            <User size={14} className="inline mr-1" />Personal
          </button>
          <button className={`rounded-md px-3 py-1.5 text-xs font-medium ${uploadType === 'application' ? 'bg-white text-ink shadow-sm dark:bg-stone-700' : 'text-stone-500'}`} onClick={() => setUploadType('application')} disabled={uploading}>
            <Briefcase size={14} className="inline mr-1" />Candidatura
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600 dark:text-stone-400">Archivos</label>
            <input ref={fileInputRef} type="file" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
              className="block w-full text-xs text-stone-500 file:mr-2 file:rounded file:border-0 file:bg-ink file:px-3 file:py-1.5 file:text-xs file:text-white file:cursor-pointer dark:file:bg-mint"
              onChange={handleFileSelect} disabled={uploading} />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-stone-600 dark:text-stone-400">Categoría</label>
            <select className="input h-9 min-h-0 px-2 py-1 text-sm" value={category} onChange={(e) => setCategory(e.target.value)} disabled={uploading}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>

          {uploadType === 'application' ? (
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-600 dark:text-stone-400">Candidatura</label>
              <select className="input h-9 min-h-0 px-2 py-1 text-sm" value={applicationId} onChange={(e) => setApplicationId(e.target.value)} disabled={uploading}>
                <option value="">Seleccionar...</option>
                {apps.filter(a => a.company_name).map((a) => (
                  <option key={a.id} value={a.id}>{a.company_name} - {a.position}</option>
                ))}
              </select>
            </div>
          ) : null}
        </div>

        {showingFiles ? (
          <div className="mt-4 space-y-3">
            <p className="text-xs font-medium text-stone-500">{selectedFiles.length} archivo(s)</p>
            {selectedFiles.map((sf, i) => (
              <div key={i} className="rounded-md border border-stone-200 bg-stone-50 p-3 dark:border-stone-700 dark:bg-stone-800">
                <div className="flex items-start gap-3">
                  <FileText size={18} className="mt-0.5 shrink-0 text-stone-400" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <input className="input h-8 min-h-0 flex-1 px-2 py-1 text-sm" value={sf.name}
                        onChange={(e) => updateFileName(i, e.target.value)} disabled={sf.status === 'uploading' || sf.status === 'done'} />
                      <button onClick={() => removeFile(i)} className="grid size-8 shrink-0 place-items-center rounded-md text-stone-500 hover:bg-rose-50 hover:text-rose-700" disabled={sf.status === 'uploading'}><Trash2 size={14} /></button>
                    </div>
                    <p className="mt-1 text-xs text-stone-400">{formatSize(sf.size)}</p>
                    {sf.status === 'uploading' ? <p className="mt-1 flex items-center gap-1 text-xs text-sky-600"><Loader size={11} className="animate-spin" /> Subiendo...</p>
                    : sf.status === 'done' ? <p className="mt-1 flex items-center gap-1 text-xs text-emerald-600"><CheckCircle2 size={11} /> Subido</p>
                    : sf.status === 'error' ? <p className="mt-1 flex items-center gap-1 text-xs text-rose-600"><XCircle size={11} /> {sf.error}</p> : null}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <button onClick={handleUpload}
          disabled={uploading || selectedFiles.length === 0 || (uploadType === 'application' && !applicationId)}
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-md bg-ink px-4 text-sm font-medium text-white disabled:opacity-50 dark:bg-mint">
          {uploading ? <Loader size={15} className="animate-spin" /> : <Upload size={15} />}
          {uploading ? `Subiendo (${selectedFiles.filter((f) => f.status === 'done' || f.status === 'uploading').length}/${selectedFiles.length})` : `Subir ${selectedFiles.length} archivo${selectedFiles.length !== 1 ? 's' : ''}`}
        </button>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-8 text-sm text-stone-500"><Loader size={14} className="animate-spin" /> Cargando...</div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-md border border-stone-200 bg-white py-12 text-center dark:border-stone-800 dark:bg-stone-900">
          <FileText className="text-stone-300 dark:text-stone-600" size={40} />
          {filterCategory ? (
            <>
              <p className="text-sm text-stone-500">No hay archivos en <strong>{filterCategory}</strong></p>
              <button onClick={() => setFilterCategory('')} className="text-xs text-mint hover:underline">Ver todas las categorías</button>
            </>
          ) : (
            <>
              <p className="text-sm text-stone-500">No hay archivos</p>
              <p className="text-xs text-stone-400">Selecciona archivos arriba y súbelos</p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => setFilterCategory('')} className={`rounded-md px-3 py-1.5 text-xs font-medium ${!filterCategory ? 'bg-ink text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-400'}`}>Todas</button>
            {categories.map((c) => (
              <button key={c} onClick={() => setFilterCategory(c)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium ${filterCategory === c ? 'bg-ink text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-400'}`}>{c}</button>
            ))}
          </div>

          <div className="overflow-hidden rounded-md border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-stone-50 text-stone-500 dark:bg-stone-800 dark:text-stone-400">
                  <tr>
                    <th className="px-5 py-3 font-medium">Nombre</th>
                    <th className="px-5 py-3 font-medium">Categoría</th>
                    <th className="px-5 py-3 font-medium">Tipo</th>
                    <th className="px-5 py-3 font-medium">Subido</th>
                    <th className="px-5 py-3 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id} className="border-t border-stone-100 dark:border-stone-800">
                      <td className="flex items-center gap-3 px-5 py-4 font-medium">
                        <FileText size={16} className="shrink-0 text-stone-400" />
                        <span className="truncate">{item.filename}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${CATEGORY_COLORS[item.category] ?? CATEGORY_COLORS.Otros}`}>{item.category ?? 'Otros'}</span>
                      </td>
                      <td className="px-5 py-4 text-stone-600 dark:text-stone-400">{item.type}</td>
                      <td className="px-5 py-4 text-stone-600 dark:text-stone-400">{item.created_at}</td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <a href={`/api/documents/${item.id}/download`} target="_blank" rel="noreferrer" className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800" title="Descargar"><Download size={16} /></a>
                          <button onClick={() => setDeleting(item)} className="grid size-8 place-items-center rounded-md text-stone-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-900/20" title="Eliminar"><Trash2 size={16} /></button>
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
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <FileText size={16} className="shrink-0 text-stone-400" />
                      <span className="font-medium truncate">{item.filename}</span>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <a href={`/api/documents/${item.id}/download`} target="_blank" rel="noreferrer" className="grid size-9 place-items-center rounded-md text-stone-400 hover:bg-stone-100"><Download size={17} /></a>
                      <button onClick={() => setDeleting(item)} className="grid size-9 place-items-center rounded-md text-stone-400 hover:bg-rose-50 hover:text-rose-700"><Trash2 size={17} /></button>
                    </div>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-stone-500">
                    <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium ${CATEGORY_COLORS[item.category] ?? CATEGORY_COLORS.Otros}`}>{item.category ?? 'Otros'}</span>
                    <span>{item.created_at}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} onConfirm={handleDelete}
        title="Eliminar archivo" message={`¿Eliminar ${deleting?.filename ?? ''}?`} />
    </div>
  );
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}
