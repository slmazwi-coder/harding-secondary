import React from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard } from 'lucide-react';
import { adminSections } from './AdminLayout';

export const AdminDashboard = () => {
  return (
    <div className="max-w-6xl">
      <div className="mb-8 border-l-4 border-school-primary pl-5">
        <p className="mb-1 text-xs font-bold uppercase tracking-[0.16em] text-school-primary">Welcome to your workspace</p>
        <h1 className="text-2xl font-bold">School corridor</h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-400">Choose an area to manage website content or review learner services.</p>
      </div>
      <Link to="/" className="mb-8 inline-flex items-center gap-2 rounded-md border border-gray-700 bg-gray-800 px-4 py-3 text-sm font-semibold text-gray-200 hover:border-school-primary">
        <LayoutDashboard size={17} className="text-school-primary" /> Open public website
      </Link>
      <div className="space-y-8">
        {adminSections.map(section => (
          <section key={section.label}>
            <h2 className="mb-3 border-b border-gray-700 pb-2 text-xs font-bold uppercase tracking-[0.16em] text-gray-400">{section.label}</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {section.items.map(item => {
                const Icon = item.icon;
                return <Link key={item.path} to={item.path} className="group flex min-h-20 items-center gap-4 border border-gray-700 bg-gray-800 px-4 py-3 transition-colors hover:border-school-primary hover:bg-gray-800/80">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center border-l-2 border-school-primary bg-gray-700 text-green-300"><Icon size={19} /></span>
                  <span className="min-w-0"><span className="block text-sm font-semibold text-white group-hover:text-green-300">{item.label}</span><span className="mt-1 block text-xs leading-snug text-gray-400">{item.description}</span></span>
                </Link>;
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
