import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth-api';

export default async function Home() {
  const session = await getSession();
  if (session) {
    if (session.user.role === 'super_admin') redirect('/admin');
    else redirect('/store');
  }
  redirect('/login');
}
