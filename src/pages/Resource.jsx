import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import api from '../services/api';
import ResourceForm from '../components/ResourceForm';
import { Pager, Status, Table, act, useFetch } from '../components/ui';
import resources from './resources';

export default function Resource({ name }) {
  const config = resources[name];
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const { data, loading, error, reload } = useFetch(`/${name}`, { search, page, limit: 10, sort: 'newest' });

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h1 className="mr-auto text-2xl font-bold">Manage {config.title}</h1>
        <input className="input !w-56" placeholder="Search…" aria-label="Search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <button className="btn-primary" onClick={() => setEditing({ isSample: false })}><Plus size={16} />Add {config.singular}</button>
      </div>
      <Status loading={loading && !data} error={error} empty={data && !data.items.length} onRetry={reload} />
      {data?.items.length > 0 && (
        <Table head={['Name', name === 'blogs' ? 'Views' : 'Location', config.column[0], 'Actions']}>
          {data.items.map((i) => (
            <tr key={i._id}>
              <td><div className="flex items-center gap-3"><img src={i.images?.[0]?.url || '/fallback.svg'} onError={(e) => (e.currentTarget.src = '/fallback.svg')} alt="" className="h-10 w-14 rounded-md object-cover" /><b>{i.name}</b></div></td>
              <td>{name === 'blogs' ? i.views : `${i.city}, ${i.state}`}</td>
              <td>{config.column[1](i)}</td>
              <td className="whitespace-nowrap">
                <button className="btn-outline mr-2" onClick={() => setEditing(i)}><Pencil size={14} />Edit</button>
                <button className="btn-danger" onClick={() => window.confirm(`Delete “${i.name}”? Related references are removed too.`) && act(api.delete(`/admin/${name}/${i._id}`), 'Deleted', () => (data.items.length === 1 && page > 1 ? setPage(page - 1) : reload()))}><Trash2 size={14} />Delete</button>
              </td>
            </tr>
          ))}
        </Table>
      )}
      <Pager data={data} setPage={setPage} />
      {editing && <ResourceForm resource={name} config={config} item={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}
