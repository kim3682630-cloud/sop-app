'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Beaker, ChevronDown, ChevronUp } from 'lucide-react';

interface Step {
  id: number;
  stepNumber: number;
  title: string;
  description: string;
  imageUrl?: string;
  tips?: string;
}

interface Material {
  id: number;
  materialName: string;
  amount: string;
  unit: string;
  notes?: string;
  isOptional: boolean;
}

interface Product {
  id: number;
  name: string;
  category: string;
  imageUrl?: string;
  description?: string;
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'sop' | 'formula'>('sop');
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [expandedTips, setExpandedTips] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetchDetail();
  }, [params.id]);

  async function fetchDetail() {
    try {
      const res = await fetch(`/api/products?id=${params.id}`);
      const data = await res.json();
      if (data.product) {
        setProduct(data.product);
        setSteps(data.steps || []);
        setMaterials(data.materials || []);
      }
    } catch {
      console.error('Failed to load');
    } finally {
      setLoading(false);
    }
  }

  function toggleStep(stepId: number) {
    setCompletedSteps(prev => {
      const next = new Set(prev);
      if (next.has(stepId)) next.delete(stepId);
      else next.add(stepId);
      return next;
    });
  }

  function toggleTip(stepId: number) {
    setExpandedTips(prev => {
      const next = new Set(prev);
      if (next.has(stepId)) next.delete(stepId);
      else next.add(stepId);
      return next;
    });
  }

  const progress = steps.length > 0 ? Math.round((completedSteps.size / steps.length) * 100) : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#e94560] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <p className="text-gray-400 mb-4">产品不存在</p>
        <button onClick={() => router.back()} className="text-[#e94560] text-sm">返回</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#1a1a2e] to-[#16213e] text-white px-4 pt-12 pb-6">
        <div className="flex items-center gap-3 mb-4">
          <button onClick={() => router.back()} className="p-1.5 rounded-xl hover:bg-white/10 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="font-bold text-lg leading-tight">{product.name}</h1>
            <p className="text-xs text-gray-400 mt-0.5">{product.category}</p>
          </div>
        </div>

        {/* Product image */}
        <div className="w-full h-40 bg-white/10 backdrop-blur rounded-2xl flex items-center justify-center overflow-hidden">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-6xl">🧋</span>
          )}
        </div>
      </div>

      {/* Progress */}
      {steps.length > 0 && (
        <div className="px-4 -mt-4 relative z-10">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-800">完成进度</span>
              <span className="text-sm font-bold text-[#e94560]">{progress}%</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-[#e94560] to-[#ff6b6b] h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="px-4 mt-4">
        <div className="flex bg-gray-100 rounded-xl p-1">
          <button
            onClick={() => setActiveTab('sop')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'sop' ? 'bg-white shadow-sm text-[#e94560]' : 'text-gray-500'
            }`}
          >
            📋 SOP步骤
          </button>
          <button
            onClick={() => setActiveTab('formula')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'formula' ? 'bg-white shadow-sm text-[#e94560]' : 'text-gray-500'
            }`}
          >
            🧪 配方原料
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 mt-4 space-y-3">
        {activeTab === 'sop' && (
          <>
            {steps.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <p className="text-sm">暂无 SOP 步骤</p>
              </div>
            ) : (
              steps.map(step => (
                <div key={step.id} className="space-y-2">
                  <div
                    className={`step-card bg-white rounded-2xl border transition-all ${
                      completedSteps.has(step.id) ? 'border-green-200 bg-green-50' : 'border-gray-100'
                    }`}
                  >
                    <div className="flex items-start gap-3 p-4">
                      {/* Check circle */}
                      <button
                        onClick={() => toggleStep(step.id)}
                        className="flex-shrink-0 mt-0.5"
                      >
                        <CheckCircle2
                          className={`w-6 h-6 transition-colors ${
                            completedSteps.has(step.id) ? 'text-green-500' : 'text-gray-300'
                          }`}
                          fill={completedSteps.has(step.id) ? '#22c55e' : 'none'}
                        />
                      </button>

                      <div className="flex-1 min-w-0">
                        {/* Step number */}
                        <div className="flex items-center gap-2 mb-1">
                          <span className="w-6 h-6 bg-[#e94560] text-white text-xs font-bold rounded-full flex items-center justify-center">
                            {step.stepNumber}
                          </span>
                          <h3 className={`font-semibold text-sm ${completedSteps.has(step.id) ? 'text-green-600 line-through' : 'text-gray-900'}`}>
                            {step.title}
                          </h3>
                        </div>

                        {/* Description */}
                        <p className={`text-sm leading-relaxed ${completedSteps.has(step.id) ? 'text-green-500' : 'text-gray-600'}`}>
                          {step.description}
                        </p>

                        {/* Image */}
                        {step.imageUrl && (
                          <img
                            src={step.imageUrl}
                            alt={step.title}
                            className="mt-2 w-full max-h-48 object-cover rounded-xl"
                          />
                        )}

                        {/* Tips toggle */}
                        {step.tips && (
                          <div className="mt-2">
                            <button
                              onClick={() => toggleTip(step.id)}
                              className="flex items-center gap-1 text-xs text-amber-600 hover:text-amber-700 font-medium"
                            >
                              💡 关键提示
                              {expandedTips.has(step.id) ? (
                                <ChevronUp className="w-3 h-3" />
                              ) : (
                                <ChevronDown className="w-3 h-3" />
                              )}
                            </button>
                            {expandedTips.has(step.id) && (
                              <div className="mt-1.5 bg-amber-50 border border-amber-100 rounded-xl p-3 text-xs text-amber-800 leading-relaxed">
                                {step.tips}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </>
        )}

        {activeTab === 'formula' && (
          <>
            {materials.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <Beaker className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-sm">暂无配方原料</p>
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="divide-y divide-gray-50">
                  {materials.map((m, i) => (
                    <div key={m.id} className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 bg-gray-100 text-gray-500 text-xs font-bold rounded-full flex items-center justify-center">
                          {i + 1}
                        </span>
                        <div>
                          <p className={`text-sm font-medium ${m.isOptional ? 'text-gray-400 italic' : 'text-gray-900'}`}>
                            {m.materialName}
                            {m.isOptional && <span className="text-gray-400 font-normal ml-1">(可选)</span>}
                          </p>
                          {m.notes && <p className="text-xs text-gray-400 mt-0.5">{m.notes}</p>}
                        </div>
                      </div>
                      <span className={`font-bold text-sm ${m.isOptional ? 'text-gray-400' : 'text-[#e94560]'}`}>
                        {m.amount} {m.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
