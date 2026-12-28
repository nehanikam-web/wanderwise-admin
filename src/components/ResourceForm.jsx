import { useState } from 'react';
import { toast } from 'react-toastify';
import { Trash2, Upload, X } from 'lucide-react';
import api from '../services/api';
import { useFetch } from './ui';

const get = (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj);
const toInput = (item, key, type) => {
  const v = get(item, key);
  if (type === 'list') return (v || []).join(', ');
  if (type === 'lines') return (v || []).join('\n');
  if (type === 'checkbox') return Boolean(v);
  if (type === 'destination') return v?._id || v || '';
  return v ?? '';
};

export default function ResourceForm({ resource, config, item, onClose, onSaved }) {
  const [values, setValues] = useState(() => Object.fromEntries(config.fields.map(([k, , t]) => [k, toInput(item, k, t)])));
  const [images, setImages] = useState(item.images || []);
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState('');
  const { data: destinations } = useFetch('/destinations', { limit: 200, sort: 'name' });
  const set = (key, value) => setValues((v) => ({ ...v, [key]: value }));

  const upload = async (files, replaceAt) => {
    if (!files.length) return;
    const body = new FormData();
    [...files].forEach((f) => body.append('images', f));
    setBusy('upload');
    try {
      const { data } = await api.post('/admin/uploads', body);
      setImages((list) => (replaceAt === undefined ? [...list, ...data] : list.map((im, i) => (i === replaceAt ? data[0] : im))));
      toast.success('Uploaded. Save the form to keep the change.');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy('');
    }
  };
  const addUrl = () => {
    if (!/^https?:\/\/\S+$/.test(url)) return toast.error('Enter a full image URL.');
    setImages([...images, { url }]);
    setUrl('');
  };

  const save = async (e) => {
    e.preventDefault();
    const body = { images };
    for (const [key, , type] of config.fields) {
      let v = values[key];
      if (type === 'list') v = v.split(',').map((s) => s.trim()).filter(Boolean);
      if (type === 'lines') v = v.split('\n').map((s) => s.trim()).filter(Boolean);
      if (type === 'number') v = v === '' ? undefined : Number(v);
      const [a, b] = key.split('.');
      if (b) body[a] = { ...body[a], [b]: v ?? null };
      else if (v !== undefined) body[a] = v;
    }
    setBusy('save');
    try {
      item._id ? await api.put(`/admin/${resource}/${item._id}`, body) : await api.post(`/admin/${resource}`, body);
      toast.success('Saved');
      onSaved();
    } catch (err) {
      toast.error(err.message);
      setBusy('');
    }
  };

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/50 p-3 sm:p-8" role="dialog" aria-modal="true" aria-label={`${config.singular} form`}>
      <form onSubmit={save} className="card mx-auto max-w-3xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">{item._id ? 'Edit' : 'Add'} {config.singular}</h2>
          <button type="button" className="btn-outline" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {config.fields.map(([key, label, type = 'text', required]) =>
            type === 'checkbox' ? (
              <label key={key} className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={values[key]} onChange={(e) => set(key, e.target.checked)} />{label}</label>
            ) : (
              <label key={key} className={['textarea', 'lines'].includes(type) ? 'sm:col-span-2' : ''}>
                <span className="label">{label}{required && ' *'}</span>
                {['textarea', 'lines'].includes(type) ? (
                  <textarea className="input" rows={key === 'content' ? 10 : 3} required={required} value={values[key]} onChange={(e) => set(key, e.target.value)} />
                ) : type === 'destination' ? (
                  <select className="input" value={values[key]} onChange={(e) => set(key, e.target.value)}><option value="">None</option>{destinations?.items.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}</select>
                ) : (
                  <input className="input" type={type === 'number' ? 'number' : 'text'} step="any" required={required} value={values[key]} onChange={(e) => set(key, e.target.value)} />
                )}
              </label>
            )
          )}
        </div>
        <fieldset className="mt-5">
          <legend className="label">Images (first one is the cover)</legend>
          <div className="flex flex-wrap gap-3">
            {images.map((im, i) => (
              <div key={im.url} className="w-32">
                <img src={im.url} onError={(e) => (e.currentTarget.src = '/fallback.svg')} alt={`Image ${i + 1}`} className="h-20 w-full rounded-lg object-cover" />
                <div className="mt-1 flex justify-between text-xs">
                  <label className="cursor-pointer font-bold">Replace<input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files, i)} /></label>
                  <button type="button" className="cursor-pointer text-red-700" aria-label="Remove image" onClick={() => setImages(images.filter((_, x) => x !== i))}><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="btn-outline"><Upload size={15} />{busy === 'upload' ? 'Uploading…' : 'Upload (Cloudinary)'}<input type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} /></label>
            <input className="input !w-auto flex-1" placeholder="…or paste an image URL" aria-label="Image URL" value={url} onChange={(e) => setUrl(e.target.value)} />
            <button type="button" className="btn-outline" onClick={addUrl}>Add URL</button>
          </div>
        </fieldset>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={Boolean(busy)}>{busy === 'save' ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </div>
  );
}
