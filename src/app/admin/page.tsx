import type { Metadata } from 'next';
import { AdminDashboard } from './AdminDashboard';

export const metadata: Metadata = { title: 'Редактор' };

export default function AdminPage() {
  return <AdminDashboard />;
}
