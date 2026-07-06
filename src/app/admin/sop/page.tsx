'use client';
import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Plus, Trash2, GripVertical, Save, ChevronDown, ChevronUp, ArrowLeft } from 'lucide-react';
import { CATEGORIES } from '@/lib/utils';

interface Product {
  id: number;
  name: string;
  category: string;
}

interface Step {
  id?: number;
  stepNumber: number;
  title: string;
  description: string;
  tips: string;
  imageUrl: string;
}

export default function SOPEditorPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const productId = searchParams.get('productId');

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [steps, setSteps] = useState<Step[]>([
    { stepNumber: 1, title: '', description: '', tips: '', imageUrl: '' },
  ]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(d => {
      const prods = Array.isArray(d) ? d : [];
      setProducts(prods);
      if (productId) {
        const pid = Number(productId);
        setSelectedProductId(pid);
        loadSteps(pid);
      } else if (prods.length > 0) {
        setSelectedProductId(prods[0].id);
        loadSteps(prods[0].id);
      }
    });
  }, []);

  async function loadSteps(pid: number) {
    setLoading(true);
    const res = await fetch(`/api/products?id=${pid}`);
    const data = await res.json();
    if (data.steps?.length > 0) {
      setSteps(data.steps.map((s: any) => ({
        id: s.id,
        stepNumber: s.stepNumber,
        title: s.title,
        description: s.description,
        tips: s.tips || '',
        imageUrl: s.imageUrl || '',
      })));
    } else {
      setSteps([{ stepNumber: 1, title: '', description: '', tips: '', imageUrl: '' }]);
    }
    setLoading(false);
    setSaved(false);
  }

  function addStep() {
    setSteps(prev => [...prev, {
      stepNumber: prev.length + 1,
      title: '',
      description: '',
      tips: '',
      imageUrl: '',
    }]);
  }

  function removeStep(index: number) {
    setSteps(prev => prev.filter((_, i) => i !== index).map((s, i) => ({ ...s, stepNumber: i + 1 })));
  }

  function updateStep(index: number, field: keyof Step, value: string) {
    setSteps(prev => prev.map((s, i) => i === index ? { ...s, [field]: value } : s));
    setSaved(false);
  }

  async function handleSave() {
    if (!selectedProductId) return;
    setSaving(true);
    try {
      await fetch(`/api/sop?productId=${selectedProductId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ steps }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  }

  const selectedProduct = products.find(p => p.id === selectedProductId);

  return (
    <div className="space-y-4">
      {/* Product selector */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-gray-700 whitespace-nowrap">选择产品：</label>
          <select
            value={selectedProductId || ''}
            onChange={e => { setSelectedProductId(Number(e.target.value)); loadSteps(Number(e.target.value)); }}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560] max-w-xs"
          >
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name}（{p.category}）</option>
            ))}
          </select>
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-12 text-gray-400">加载中...</div>
        ) : steps.map((step, index) => (
          <div key={index} className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            {/* Step header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-100">
              <GripVertical className="w-4 h-4 text-gray-400 cursor-grab" />
              <span className="w-7 h-7 bg-[#e94560] text-white text-xs font-bold rounded-full flex items-center justify-center">
                {index + 1}
              </span>
              <input
                value={step.title}
                onChange={e => updateStep(index, 'title', e.target.value)}
                placeholder="步骤标题（如：备料）"
                className="flex-1 bg-transparent text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none"
              />
              {steps.length > 1 && (
                <button onClick={() => removeStep(index)} className="p-1.5 hover:bg-red-50 rounded-lg text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Step body */}
            <div className="p-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">操作说明</label>
                <textarea
                  value={step.description}
                  onChange={e => updateStep(index, 'description', e.target.value)}
                  placeholder="详细描述这一步的操作流程..."
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560] resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">关键提示（可选）</label>
                <input
                  value={step.tips}
                  onChange={e => updateStep(index, 'tips', e.target.value)}
                  placeholder="如：糖度选择、温度控制、注意事项等..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">图片URL（可选）</label>
                <input
                  value={step.imageUrl}
                  onChange={e => updateStep(index, 'imageUrl', e.target.value)}
                  placeholder="https://..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add step */}
      <button
        onClick={addStep}
        className="w-full py-3 border-2 border-dashed border-gray-200 rounded-2xl text-sm font-medium text-gray-500 hover:border-[#e94560] hover:text-[#e94560] transition-colors flex items-center justify-center gap-2"
      >
        <Plus className="w-4 h-4" />
        添加步骤
      </button>

      {/* Save */}
      <div className="flex items-center justify-between sticky bottom-4 bg-gray-50 py-3 px-1">
        <span className={`text-sm transition-opacity ${saved ? 'text-green-600 opacity-100' : 'opacity-0'}`}>
          ✅ 已保存
        </span>
        <button
          onClick={handleSave}
          disabled={saving || !selectedProductId}
          className="flex items-center gap-2 px-6 py-2.5 bg-[#e94560] hover:bg-[#d63050] disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors shadow-lg"
        >
          <Save className="w-4 h-4" />
          {saving ? '保存中...' : '保存 SOP'}
        </button>
      </div>
    </div>
  );
}
