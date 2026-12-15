import { Outlet } from 'react-router-dom';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { AdminTopNavbar } from '../components/admin/AdminTopNavbar';

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen bg-[#020817] text-slate-100">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col bg-gradient-to-b from-[#020817] via-[#071126] to-[#0b1730]">
        <AdminTopNavbar />
        <main className="flex-1 overflow-x-hidden p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
