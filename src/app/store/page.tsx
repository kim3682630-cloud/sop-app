'use client';
import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Search,
  Coffee,
  ChevronRight,
  LogOut,
  User,
  LayoutGrid,
  List,
} from 'lucide-react';
import { CATEGORIES, CATEGORY_COLORS } from '@/lib/utils';

interface Product {
  id: number;
  name: string;
  category: string;
  imageUrl?: string;
  status: string;
}

export default function StorePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('全部');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const res = await fetch('/api/products');
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  const filtered = products.filter(p => {
    const matchCategory = activeCategory === '全部' || p.category === activeCategory;
    const matchSearch = !search || p.name.includes(search);
    return matchCategory && matchSearch;
  });

  const roleLabel = session?.user?.role === 'super_admin' ? '超级管理员' : '门店员工';

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#1a1a2e] to-[#16213e] text-white px-4 pt-12 pb-6 safe-top">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-lg font-bold">SOP配方库</h1>
            <p className="text-xs text-gray-400 mt-0.5">
              {session?.user?.name} · {roleLabel}
            </p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="p-2 rounded-xl hover:bg-white/10 transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="搜索产品名称..."
            className="w-full pl-10 pr-4 py-2.5 bg-white/10 backdrop-blur border border-white/10 rounded-xl text-white placeholder-gray-400 text-sm focus:outline-none focus:bg-white/15 transition-all"
          />
        </div>
      </div>

      {/* Category tabs */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="flex overflow-x-auto scrollbar-hide px-4 py-3 gap-2">
          {['全部', ...CATEGORIES].map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeCategory === cat
                  ? 'bg-[#e94560] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* View toggle */}
        <div className="flex justify-end px-4 pb-2">
          <div className="flex bg-gray-100 rounded-lg p-0.5 gap-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm' : ''}`}
            >
              <LayoutGrid className="w-4 h-4 text-gray-600" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm' : ''}`}
            >
              <List className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Product list */}
      <div className="px-4 py-4">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-[#e94560] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Coffee className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">{search ? '没有找到相关产品' : '暂无产品'}</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 gap-3">
            {filtered.map(p => (
              <ProductCard key={p.id} product={p} onClick={() => router.push(`/store/product/${p.id}`)} />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(p => (
              <ProductRow key={p.id} product={p} onClick={() => router.push(`/store/product/${p.id}`)} />
            ))}
          </div>
        )}
      </div>

      {/* Bottom Tab Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-bottom">
        <div className="flex max-w-md mx-auto">
          <button className="flex-1 py-3 flex flex-col items-center gap-0.5 text-[#e94560]">
            <Coffee className="w-5 h-5" />
            <span className="text-xs font-medium">配方</span>
          </button>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="flex-1 py-3 flex flex-col items-center gap-0.5 text-gray-400 hover:text-gray-600"
          >
            <User className="w-5 h-5" />
            <span className="text-xs">我的</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function ProductCard({ product, onClick }: { product: Product; onClick: () => void }) {
  const color = CATEGORY_COLORS[product.category] || CATEGORY_COLORS['其他'];

  return (
    <button
      onClick={onClick}
      className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 text-left hover:shadow-md transition-shadow"
    >
      {/* Image placeholder */}
      <div className="w-full aspect-square bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl flex items-center justify-center mb-2.5 overflow-hidden">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-4xl">🧋</span>
        )}
      </div>
      <div>
        <h3 className="font-semibold text-sm text-gray-900 truncate">{product.name}</h3>
        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>
          {product.category}
        </span>
      </div>
    </button>
  );
}

function ProductRow({ product, onClick }: { product: Product; onClick: () => void }) {
  const color = CATEGORY_COLORS[product.category] || CATEGORY_COLORS['其他'];

  return (
    <button
      onClick={onClick}
      className="w-full bg-white rounded-xl p-3 shadow-sm border border-gray-100 flex items-center gap-3 hover:shadow-md transition-shadow text-left"
    >
      <div className="w-14 h-14 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl flex items-center justify-center flex-shrink-0">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover rounded-xl" />
        ) : (
          <span className="text-2xl">🧋</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-sm text-gray-900 truncate">{product.name}</h3>
        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>
          {product.category}
        </span>
      </div>
      <ChevronRight className="w-5 h-5 text-gray-300 flex-shrink-0" />
    </button>
  );
}
