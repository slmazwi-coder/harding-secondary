import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { getSupabaseClient } from './utils/auth';
import {
  Newspaper, Info, Trophy, FileText, Activity, Users, Phone, LogOut,
  LayoutDashboard, ShieldCheck, ArrowLeft, FolderUp, DollarSign, User, ClipboardList, Scale, PanelsTopLeft,
} from 'lucide-react';

export const adminSections = [
  { label: 'School Office', items: [
    { path: '/admin/news', label: 'News & Notices', icon: Newspaper, description: 'Publish website updates' },
    { path: '/admin/about', label: 'About the School', icon: Info, description: 'Edit history and principal message' },
    { path: '/admin/admissions', label: 'Admissions', icon: ClipboardList, description: 'Update dates and requirements' },
    { path: '/admin/site-content', label: 'Website Content', icon: PanelsTopLeft, description: 'Edit home, hero and fee copy' },
    { path: '/admin/policy', label: 'School Policy', icon: Scale, description: 'Manage rules and guidance' },
    { path: '/admin/contact', label: 'Contact Details', icon: Phone, description: 'Update school contact information' },
  ]},
  { label: 'Learning & Activities', items: [
    { path: '/admin/academic', label: 'Academics', icon: Activity, description: 'Manage subjects and activities' },
    { path: '/admin/sports', label: 'Sports', icon: Trophy, description: 'Manage sport codes and results' },
    { path: '/admin/achievements', label: 'Achievements', icon: Trophy, description: 'Update results and hall of fame' },
    { path: '/admin/documents', label: 'Documents', icon: FileText, description: 'Publish school documents' },
    { path: '/admin/staff', label: 'Staff Directory', icon: User, description: 'Update staff profiles' },
  ]},
  { label: 'Learner Services', items: [
    { path: '/admin/applications', label: 'Applications', icon: Users, description: 'Review submitted applications' },
    { path: '/admin/payments', label: 'Payments', icon: DollarSign, description: 'Review fee payments' },
    { path: '/admin/student-documents', label: 'Student Documents', icon: FolderUp, description: 'Upload learner reports' },
  ]},
];

export const AdminLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = React.useState('');

  const handleLogout = async () => {
    setLogoutError('');
    const { error } = await getSupabaseClient().auth.signOut();
    if (error) {
      setLogoutError('Unable to sign out. Please try again.');
      return;
    }
    navigate('/admin/login');
  };

  const goBackToSite = () => navigate('/');

  const activeLabel = adminSections.flatMap(section => section.items).find(item => item.path === location.pathname)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="border-b border-amber-500/20 bg-amber-500/10 px-4 py-1.5 text-center text-[10px] font-bold uppercase tracking-[0.16em] text-amber-200">
        Staff workspace <span className="mx-2 text-amber-500">/</span> Content saves in this browser
      </div>
      <div className="lg:flex">
        <aside className="hidden min-h-[calc(100vh-30px)] w-64 shrink-0 flex-col border-r border-gray-700 bg-gray-800 lg:flex">
          <div className="border-b border-gray-700 px-5 py-6">
            <Link to="/admin" className="flex items-center gap-3 text-lg font-bold text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-school-primary text-sm text-white">HSS</span>
              <span className="leading-tight">Staff Portal<span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-gray-400">School corridor</span></span>
            </Link>
          </div>
          <nav aria-label="Staff portal sections" className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
            <Link to="/admin" className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold ${location.pathname === '/admin' ? 'bg-school-primary text-white' : 'text-gray-300 hover:bg-gray-700'}`}>
              <LayoutDashboard size={17} /> Overview
            </Link>
            {adminSections.map(section => (
              <section key={section.label}>
                <h2 className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-gray-500">{section.label}</h2>
                <div className="space-y-0.5">
                  {section.items.map(item => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return <Link key={item.path} to={item.path} aria-current={isActive ? 'page' : undefined} className={`flex items-center gap-3 rounded-md border-l-2 px-3 py-2 text-sm font-medium transition-colors ${isActive ? 'border-school-primary bg-gray-700 text-white' : 'border-transparent text-gray-300 hover:bg-gray-700 hover:text-white'}`}><Icon size={16} className="shrink-0" /><span>{item.label}</span></Link>;
                  })}
                </div>
              </section>
            ))}
          </nav>
          <div className="space-y-1 border-t border-gray-700 p-3">
            <button onClick={goBackToSite} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-300 hover:bg-gray-700 hover:text-white"><ArrowLeft size={16} /> View public website</button>
            <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-300 hover:bg-red-950/50 hover:text-red-300"><LogOut size={16} /> Sign out</button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-gray-700 bg-gray-800 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Link to="/admin" className="font-bold text-white lg:hidden"><span className="text-school-primary">HSS</span> Staff</Link>
              <span className="hidden text-sm text-gray-500 lg:inline">Staff Portal</span>
              <span className="hidden text-gray-600 lg:inline">/</span>
              <h1 className="truncate text-sm font-semibold text-gray-200">{activeLabel}</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-green-400 sm:flex"><ShieldCheck size={13} /> Protection active</span>
              <button onClick={handleLogout} className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-red-300 lg:hidden"><LogOut size={15} /> Sign out</button>
            </div>
          </header>

          <nav aria-label="Staff portal sections" className="flex gap-5 overflow-x-auto border-b border-gray-700 bg-gray-800/70 px-4 py-3 lg:hidden">
            <Link to="/admin" className={`shrink-0 text-xs font-semibold ${location.pathname === '/admin' ? 'text-green-400' : 'text-gray-400'}`}>Overview</Link>
            {adminSections.map(section => (
              <div key={section.label} className="flex shrink-0 items-center gap-2.5">
                <span className="text-[9px] font-bold uppercase tracking-wider text-gray-600">{section.label}</span>
                {section.items.map(item => <Link key={item.path} to={item.path} aria-current={location.pathname === item.path ? 'page' : undefined} className={`whitespace-nowrap text-xs font-medium ${location.pathname === item.path ? 'text-green-400' : 'text-gray-300'}`}>{item.label}</Link>)}
              </div>
            ))}
            <button onClick={goBackToSite} className="shrink-0 text-xs font-medium text-gray-400">Public site</button>
          </nav>

          <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
            {logoutError && <p role="alert" className="mb-4 text-sm text-red-400">{logoutError}</p>}
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};
