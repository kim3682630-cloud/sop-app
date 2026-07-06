'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, Users, Store, TrendingUp, Clock } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, users: 0, stores: 5 });

  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(d => {
      if (Array.isArray(d)) setStats(s => ({ ...s, products: d.length }));
    });
  }, []);

  const cards = [
    {
      title: '产品总数',
      value: stats.products,
      icon: Package,
      color: 'from-blue-500 to-blue-600',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      href: '/admin/products',
    },
    {
      title: '门店数量',
      value: stats.stores,
      icon: Store,
      color: 'from-emerald-500 to-emerald-600',
      bg: 'bg-emerald-50',
      text: 'text-emerald-600',
      href: '/admin/stores',
    },
    {
      title: '账号总数',
      value: stats.users,
      icon: Users,
      color: 'from-purple-500 to-purple-600',
      bg: 'bg-purple-50',
      text: 'text-purple-600',
      href: '/admin/users',
    },
    {
      title: '本月更新',
      value: '—',
      icon: TrendingUp,
      color: 'from-orange-500 to-orange-600',
      bg: 'bg-orange-50',
      text: 'text-orange-600',
      href: '/admin/sop',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {cards.map(card => (
          <Link
            key={card.title}
            href={card.href}
            className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-all group"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">{card.title}</p>
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
              </div>
              <div className={`${card.bg} p-2.5 rounded-xl`}>
                <card.icon className={`w-5 h-5 ${card.text}`} />
              </div>
            </div>
            <div className={`mt-3 text-xs ${card.text} font-medium group-hover:underline`}>
              前往管理 →
            </div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-800 mb-4">快速操作</h3>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: '新增产品', href: '/admin/products?new=true', emoji: '➕' },
            { label: '编辑SOP', href: '/admin/sop', emoji: '📋' },
            { label: '管理账号', href: '/admin/users', emoji: '👤' },
            { label: '门店设置', href: '/admin/stores', emoji: '🏪' },
            { label: '配方库', href: '/admin/formula', emoji: '🧪' },
            { label: '查看门店端', href: '/store', emoji: '📱' },
          ].map(action => (
            <Link
              key={action.label}
              href={action.href}
              className="flex items-center gap-2 px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-sm font-medium text-gray-700 transition-colors"
            >
              <span className="text-lg">{action.emoji}</span>
              {action.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Recent info */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-400" />
          使用说明
        </h3>
        <div className="space-y-3">
          {[
            { title: '门店员工访问地址', desc: '直接访问本系统 URL，用分配的账号登录即可查看 SOP 和配方', color: 'bg-blue-100 text-blue-700' },
            { title: '编辑 SOP', desc: '进入「SOP管理」→ 选择产品 → 添加/编辑步骤 → 保存', color: 'bg-green-100 text-green-700' },
            { title: '账号权限', desc: '超级管理员可增删改所有内容；门店员工仅可查看，无编辑权限', color: 'bg-purple-100 text-purple-700' },
          ].map((tip, i) => (
            <div key={i} className={`flex gap-3 p-3 rounded-xl ${tip.color}`}>
              <span className="font-semibold text-sm whitespace-nowrap">{tip.title}</span>
              <span className="text-sm opacity-80">{tip.desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
