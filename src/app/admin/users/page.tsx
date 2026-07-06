'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Shield, User } from 'lucide-react';

const INITIAL_USERS = [
  { id: 1, username: 'admin', realName: '管理员', role: 'super_admin', store: '总部', isActive: true },
  { id: 2, username: 'store01_manager', realName: '张店长', role: 'store_admin', store: '门店01 - 江汉路店', isActive: true },
  { id: 3, username: 'store01_staff01', realName: '李店员', role: 'store_staff', store: '门店01 - 江汉路店', isActive: true },
  { id: 4, username: 'store01_staff02', realName: '王店员', role: 'store_staff', store: '门店01 - 江汉路店', isActive: true },
  { id: 5, username: 'store02_manager', realName: '赵店长', role: 'store_admin', store: '门店02 - 光谷店', isActive: true },
  { id: 6, username: 'store02_staff01', realName: '孙店员', role: 'store_staff', store: '门店02 - 光谷店', isActive: true },
];

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  super_admin: { label: '超级管理员', color: 'bg-purple-100 text-purple-700' },
  store_admin: { label: '门店管理员', color: 'bg-blue-100 text-blue-700' },
  store_staff: { label: '门店员工', color: 'bg-gray-100 text-gray-600' },
};

export default function UsersPage() {
  const [users, setUsers] = useState(INITIAL_USERS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    username: '',
    password: '',
    realName: '',
    role: 'store_staff',
    storeId: '2',
  });
  const [stores] = useState([
    { id: '2', name: '门店01 - 江汉路店' },
    { id: '3', name: '门店02 - 光谷店' },
    { id: '4', name: '门店03 - 武昌店' },
    { id: '5', name: '门店04 - 汉街店' },
    { id: '6', name: '门店05 - 徐东店' },
  ]);

  function handleSave() {
    if (!form.username || !form.password || !form.realName) return;
    const store = stores.find(s => s.id === form.storeId);
    setUsers(prev => [...prev, {
      id: Date.now(),
      username: form.username,
      realName: form.realName,
      role: form.role as any,
      store: store?.name || '',
      isActive: true,
    }]);
    setShowForm(false);
    setForm({ username: '', password: '', realName: '', role: 'store_staff', storeId: '2' });
  }

  function handleDelete(id: number) {
    if (!confirm('确认删除该账号？')) return;
    setUsers(prev => prev.filter(u => u.id !== id));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-700">账号列表</h3>
          <p className="text-xs text-gray-400 mt-0.5">共 {users.length} 个账号</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#e94560] hover:bg-[#d63050] text-white rounded-xl text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          新增账号
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">账号信息</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">角色</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">所属门店</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">状态</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {users.map(user => (
              <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center">
                      {user.role === 'super_admin' ? (
                        <Shield className="w-4 h-4 text-purple-500" />
                      ) : (
                        <User className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-sm text-gray-900">{user.realName}</p>
                      <p className="text-xs text-gray-400">@{user.username}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${ROLE_LABELS[user.role]?.color}`}>
                    {ROLE_LABELS[user.role]?.label}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-sm text-gray-600">{user.store}</span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs font-medium ${user.isActive ? 'text-green-600' : 'text-gray-400'}`}>
                    {user.isActive ? '● 启用' : '○ 禁用'}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center justify-end gap-1">
                    {user.role !== 'super_admin' && (
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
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
              <h3 className="font-semibold text-gray-900">新增账号</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">真实姓名</label>
                <input value={form.realName} onChange={e => setForm({ ...form, realName: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]" placeholder="如：张三" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">登录用户名</label>
                <input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]" placeholder="唯一用户名" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">登录密码</label>
                <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]" placeholder="初始密码" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">角色</label>
                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]">
                  <option value="store_staff">门店员工（仅查看）</option>
                  <option value="store_admin">门店管理员</option>
                  <option value="super_admin">超级管理员</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">所属门店</label>
                <select value={form.storeId} onChange={e => setForm({ ...form, storeId: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]">
                  <option value="">无（仅管理员）</option>
                  {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowForm(false)} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50">取消</button>
                <button onClick={handleSave} className="flex-1 py-2.5 bg-[#e94560] hover:bg-[#d63050] text-white rounded-xl text-sm font-medium transition-colors">创建账号</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
