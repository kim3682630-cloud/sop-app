import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sopSteps } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { requireAuth } from '@/lib/auth-api';

// PUT /api/sop?productId=1 - 批量更新 SOP 步骤
export async function PUT(req: NextRequest) {
  try {
    await requireAuth();
    const { searchParams } = new URL(req.url);
    const productId = Number(searchParams.get('productId'));
    const body = await req.json();
    const { steps } = body;

    if (!productId) return NextResponse.json({ error: '缺少 productId' }, { status: 400 });

    // 删除旧的步骤
    await db.delete(sopSteps).where(eq(sopSteps.productId, productId));

    // 批量插入新步骤
    if (steps && steps.length > 0) {
      const newSteps = steps.map((step: any, index: number) => ({
        productId,
        stepNumber: index + 1,
        title: step.title,
        description: step.description,
        imageUrl: step.imageUrl || null,
        tips: step.tips || null,
        sortOrder: index,
      }));
      await db.insert(sopSteps).values(newSteps);
    }

    const saved = await db
      .select()
      .from(sopSteps)
      .where(eq(sopSteps.productId, productId))
      .orderBy(asc(sopSteps.stepNumber));

    return NextResponse.json(saved);
  } catch (e: any) {
    if (e.message === 'UNAUTHORIZED') return NextResponse.json({ error: '请先登录' }, { status: 401 });
    if (e.message === 'FORBIDDEN') return NextResponse.json({ error: '无权限' }, { status: 403 });
    console.error(e);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}

import { asc } from 'drizzle-orm';
