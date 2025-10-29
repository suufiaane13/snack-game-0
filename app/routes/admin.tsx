import { AdminLayout } from '../components/admin/AdminLayout';
import { Outlet } from 'react-router';
import type { Route } from "./+types/admin";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Administration - Snake Game" },
    { name: "description", content: "Administration Snake Game" },
  ];
}

export default function Admin() {
    return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}