import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function getSession() {
  return getServerSession(authOptions);
}

export async function requireAuth() {
  const session = await getSession();
  if (!session?.user) throw new Error('UNAUTHORIZED');
  return session;
}

export async function requireAdmin() {
  const session = await requireAuth();
  if (session.user.role !== 'super_admin') throw new Error('FORBIDDEN');
  return session;
}

export async function requireManagerOrAdmin() {
  const session = await requireAuth();
  if (!['super_admin', 'store_admin'].includes(session.user.role)) throw new Error('FORBIDDEN');
  return session;
}
