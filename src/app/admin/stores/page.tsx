'use client';
import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';

const INITIAL_STORES = [
  { id: 1, name: '总店', code: 'HQ', address: '总部', contact: '', isActive: true },
  { id: 2, name: '门店01 - 江汉路店', code: 'STORE01', address: '', contact: '', isActive: true },
  { id: 3, name: '门店02 - 光谷店', code: 'STORE02', address: '', contact: '', isActive: true },
  { id: 4, name: '门店03 - 武昌店', code: 'STORE03', address: '', contact: '', isActive: true },
  { id: 5, name: '门店04 - 汉街店', code: 'STORE04', address: '', contact: '', isActive: true },
  { id: 6, name: '门店05 - 徐东店', code: 'STORE05', address: '', contact: '', isActive: true },
];

export default function StoresPage() {
  const [stores, setStores] = useState(INITIAL_STORES);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<typeof INITIAL_STORES[0] | null>(null);
  const [form, setForm] = useState({ name: '', code: '', address: '', contact: '' });

  function openNew() {
    setEditing(null);
    setForm({ name: '', code: '', address: '', contact: '' });
    setShowForm(true);
  }

  function openEdit(store: typeof INITIAL_STORES[0]) {
    setEditing(store);
    setForm({ name: store.name, code: store.code, address: store.address || '', contact: store.contact || '' });
    setShowForm(true);
  }

  function handleSave() {
    if (!form.name || !form.code) return;
    if (editing) {
      setStores(prev => prev.map(s => s.id === editing.id ? { ...s, ...form } : s));
    } else {
      setStores(prev => [...prev, { ...form, id: Date.now(), isActive: true }]);
    }
    setShowForm(false);
  }

  function handleDelete(id: number) {
    if (!confirm('确认删除该门店？')) return;
    setStores(prev => prev.filter(s => s.id !== id));
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={openNew}
          className="flex items-center gap-2 px-4 py-2 bg-[#e94560] hover:bg-[#d63050] text-white rounded-xl text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          新增门店
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">门店名称</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">编号</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">状态</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {stores.map(store => (
              <tr key={store.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🏪</span>
                    <div>
                      <p className="font-medium text-sm text-gray-900">{store.name}</p>
                      {store.address && <p className="text-xs text-gray-400">{store.address}</p>}
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-xs font-mono bg-gray-100 px-2 py-0.5 rounded text-gray-600">{store.code}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs font-medium ${store.isActive ? 'text-green-600' : 'text-gray-400'}`}>
                    {store.isActive ? '● 营业中' : '○ 已停业'}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    <button onClick={() => openEdit(store)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(store.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-400 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">{editing ? '编辑门店' : '新增门店'}</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">门店名称</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]" placeholder="如：门店01 - 江汉路店" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">编号</label>
                <input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]" placeholder="如：STORE01" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">地址（可选）</label>
                <input value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]" placeholder="" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">取消</button>
                <button onClick={handleSave} className="flex-1 py-2.5 bg-[#e94560] hover:bg-[#d63050] text-white rounded-xl text-sm font-medium transition-colors">保存</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
