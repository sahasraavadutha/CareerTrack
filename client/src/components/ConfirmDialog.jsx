import { useEffect, useRef } from 'react';

/** Uses the native <dialog>, which handles focus trapping and the Escape key. */
export default function ConfirmDialog({ title, message, confirmLabel, busy, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      className="m-auto w-[min(90vw,24rem)] rounded-xl p-6 shadow-xl backdrop:bg-slate-900/50"
    >
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button className="btn" onClick={onCancel} disabled={busy}>Cancel</button>
        <button className="btn border-red-600 bg-red-600 text-white hover:bg-red-700" onClick={onConfirm} disabled={busy}>
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
