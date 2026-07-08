import Modal from './Modal.jsx';

export default function ConfirmDialog({ open, onClose, onConfirm, title, message }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-t-md border border-stone-200 bg-white p-6 shadow-lg sm:rounded-md dark:border-stone-800 dark:bg-stone-900" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-semibold">{title ?? 'Confirmar'}</h2>
        <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">{message ?? '¿Estas seguro?'}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="h-10 rounded-md border border-stone-200 px-4 text-sm font-medium text-stone-600 hover:bg-stone-50 dark:border-stone-700 dark:text-stone-400 dark:hover:bg-stone-800">Cancelar</button>
          <button onClick={onConfirm} className="h-10 rounded-md bg-rose-600 px-4 text-sm font-medium text-white hover:bg-rose-700">Eliminar</button>
        </div>
      </div>
    </div>
  );
}
