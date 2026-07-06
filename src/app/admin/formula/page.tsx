'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { UNITS } from '@/lib/utils';

interface Material {
  id?: number;
  materialName: string;
  amount: string;
  unit: string;
  notes: string;
  isOptional: boolean;
}

interface Product {
  id: number;
  name: string;
  category: string;
}

export default function FormulaPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [materials, setMaterials] = useState<Material[]>([
    { materialName: '', amount: '', unit: 'ml', notes: '', isOptional: false },
  ]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(d => {
      const prods = Array.isArray(d) ? d : [];
      setProducts(prods);
      if (prods.length > 0 && !selectedProductId) {
        setSelectedProductId(prods[0].id);
        loadFormula(prods[0].id);
      }
    });
  }, []);

  async function loadFormula(pid: number) {
    setLoading(true);
    const res = await fetch(`/api/products?id=${pid}`);
    const data = await res.json();
    if (data.materials?.length > 0) {
      setMaterials(data.materials.map((m: any) => ({
        id: m.id,
        materialName: m.materialName,
        amount: m.amount,
        unit: m.unit,
        notes: m.notes || '',
        isOptional: m.isOptional,
      })));
    } else {
      setMaterials([{ materialName: '', amount: '', unit: 'ml', notes: '', isOptional: false }]);
    }
    setLoading(false);
    setSaved(false);
  }

  function addMaterial() {
    setMaterials(prev => [...prev, { materialName: '', amount: '', unit: 'ml', notes: '', isOptional: false }]);
  }

  function removeMaterial(index: number) {
    setMaterials(prev => prev.filter((_, i) => i !== index));
  }

  function updateMaterial(index: number, field: keyof Material, value: any) {
    setMaterials(prev => prev.map((m, i) => i === index ? { ...m, [field]: value } : m));
    setSaved(false);
  }

  async function handleSave() {
    if (!selectedProductId) return;
    setSaving(true);
    try {
      await fetch(`/api/formula?productId=${selectedProductId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ materials }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Selector */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700 whitespace-nowrap">选择产品：</label>
          <select
            value={selectedProductId || ''}
            onChange={e => { setSelectedProductId(Number(e.target.value)); loadFormula(Number(e.target.value)); }}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560] max-w-xs"
          >
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name}（{p.category}）</option>
            ))}
          </select>
        </div>
      </div>

      {/* Materials */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-700">配方原料</h3>
          <button
            onClick={addMaterial}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#e94560] border border-[#e94560]/30 rounded-lg hover:bg-[#e94560]/5 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            添加原料
          </button>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-400 text-sm">加载中...</div>
        ) : (
          <div className="space-y-2">
            {/* Header */}
            <div className="grid grid-cols-12 gap-2 px-1 text-xs font-medium text-gray-400">
              <div className="col-span-4">原料名称</div>
              <div className="col-span-2">用量</div>
              <div className="col-span-2">单位</div>
              <div className="col-span-3">备注</div>
              <div className="col-span-1"></div>
            </div>

            {materials.map((m, index) => (
              <div key={index} className="grid grid-cols-12 gap-2 items-center">
                <input
                  value={m.materialName}
                  onChange={e => updateMaterial(index, 'materialName', e.target.value)}
                  placeholder="如：芒果肉"
                  className="col-span-4 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]"
                />
                <input
                  value={m.amount}
                  onChange={e => updateMaterial(index, 'amount', e.target.value)}
                  placeholder="如：150"
                  className="col-span-2 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]"
                />
                <select
                  value={m.unit}
                  onChange={e => updateMaterial(index, 'unit', e.target.value)}
                  className="col-span-2 px-2 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]"
                >
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
                <input
                  value={m.notes}
                  onChange={e => updateMaterial(index, 'notes', e.target.value)}
                  placeholder="可选"
                  className="col-span-3 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]"
                />
                <button
                  onClick={() => removeMaterial(index)}
                  className="col-span-1 p-2 text-red-400 hover:bg-red-50 rounded-xl transition-colors flex justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Save */}
      <div className="flex items-center justify-between pt-2">
        <span className={`text-sm transition-opacity ${saved ? 'text-green-600 opacity-100' : 'opacity-0'}`}>
          ✅ 已保存
        </span>
        <button
          onClick={handleSave}
          disabled={saving || !selectedProductId}
          className="flex items-center gap-2 px-6 py-2.5 bg-[#e94560] hover:bg-[#d63050] disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors shadow-lg"
        >
          <Save className="w-4 h-4" />
          {saving ? '保存中...' : '保存配方'}
        </button>
      </div>
    </div>
  );
}
