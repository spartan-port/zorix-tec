import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { building } from '../../data/building';
import { enquiryOptions, SHEETS_URL } from '../../data/enquiry';
import { floorById } from '../../data/floors';
import { roomById } from '../../data/rooms';
import { useAppStore } from '../../store/useAppStore';

type Status = 'idle' | 'sending' | 'done' | 'error';
const field = 'w-full rounded-lg border border-line bg-slate px-3.5 py-2.5 text-sm outline-none transition focus:border-lamp';

function Choice({ name, options, value, onChange }: { name: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div role="radiogroup" className="flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o} className={`cursor-pointer rounded-full border px-4 py-2 text-sm transition ${value === o ? 'border-lamp bg-lamp text-ink' : 'border-line hover:border-lamp'}`}>
          <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} className="sr-only" />{o}
        </label>
      ))}
    </div>
  );
}

export default function EnquiryModal() {
  const open = useAppStore((s) => s.enquiryOpen);
  const close = () => useAppStore.getState().setEnquiry(false);
  const view = useAppStore((s) => s.view);
  const [f, setF] = useState({ name: '', phone: '', email: '', message: '', website: '' });
  const [config, setConfig] = useState('');
  const [timeline, setTimeline] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [err, setErr] = useState('');
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setStatus((s) => (s === 'done' ? 'idle' : s)); setErr('');
    const t = setTimeout(() => first.current?.focus(), 50);
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', k);
    return () => { clearTimeout(t); window.removeEventListener('keydown', k); };
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    const digits = f.phone.replace(/\D/g, '');
    if (f.name.trim().length < 2) return setErr('Please enter your name.');
    if (digits.length < 7 || digits.length > 15) return setErr('Please enter a valid phone number.');
    if (f.email && !/^\S+@\S+\.\S+$/.test(f.email)) return setErr('That email address looks incomplete.');
    if (!config) return setErr('Please choose 3 BHK or 4 BHK.');
    if (!timeline) return setErr('Please choose when you plan to buy.');
    const s = useAppStore.getState();
    const payload = {
      name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim(), configuration: config, timeline,
      floor: floorById(s.floorId)?.label ?? '', room: view === 'walkthrough' ? roomById(s.currentRoom)?.name ?? '' : '',
      message: f.message.trim(), website: f.website, source: `${building.projectName} · ${view}`,
    };
    if (!SHEETS_URL) { console.info('Enquiry (VITE_SHEETS_URL not set):', payload); setStatus('error'); return setErr('The form is not connected to a sheet yet (VITE_SHEETS_URL is missing).'); }
    setStatus('sending');
    try {
      // Apps Script web apps do not answer CORS pre-flights, so send a "simple" request (text/plain, no-cors).
      await fetch(SHEETS_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
      setStatus('done'); setF({ name: '', phone: '', email: '', message: '', website: '' }); setConfig(''); setTimeline('');
    } catch {
      setStatus('error'); setErr('Could not send. Check your connection and try again.');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/80 p-0 backdrop-blur-sm md:items-center md:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onPointerDown={(e) => { if (e.target === e.currentTarget) close(); }}>
          <motion.div role="dialog" aria-modal="true" aria-labelledby="enq-title"
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-line bg-night p-6 md:rounded-3xl md:p-8">
            {status === 'done' ? (
              <div className="py-10 text-center">
                <p className="font-display text-4xl">Thank you.</p>
                <p className="mx-auto mt-3 max-w-xs text-stone">We have your details and will call you soon.</p>
                <button className="btn btn-solid mt-8" onClick={close}>Back to the tour</button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div><h2 id="enq-title" className="font-display text-4xl leading-none">Enquire</h2><p className="mt-2 text-sm text-stone">{building.projectName}. Tell us what you are looking for.</p></div>
                  <button type="button" className="btn px-3 py-1.5" onClick={close} aria-label="Close">✕</button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm"><span className="mb-1.5 block text-stone">Name</span><input ref={first} className={field} value={f.name} autoComplete="name" onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
                  <label className="block text-sm"><span className="mb-1.5 block text-stone">Phone</span><input className={field} type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
                </div>
                <label className="block text-sm"><span className="mb-1.5 block text-stone">Email (optional)</span><input className={field} type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
                <fieldset><legend className="mb-2 text-sm text-stone">Home size</legend><Choice name="config" options={enquiryOptions.configurations} value={config} onChange={setConfig} /></fieldset>
                <fieldset><legend className="mb-2 text-sm text-stone">When do you plan to buy?</legend><Choice name="timeline" options={enquiryOptions.timelines} value={timeline} onChange={setTimeline} /></fieldset>
                <label className="block text-sm"><span className="mb-1.5 block text-stone">Message (optional)</span><textarea className={`${field} min-h-20 resize-y`} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
                {/* honeypot: hidden from people, bots fill it */}
                <input tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" name="website" value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
                {err && <p role="alert" className="text-sm text-[#ff9b8a]">{err}</p>}
                <button className="btn btn-solid w-full justify-center py-3 text-base disabled:opacity-60" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send enquiry'}</button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
