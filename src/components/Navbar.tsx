import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
  { name: 'Staff', path: '/staff' },
  { name: 'News & Notices', path: '/news' },
  { name: 'Achievements', path: '/achievements' },
  { name: 'Academics', path: '/academics' },
  { name: 'Sports', path: '/sports' },
  { name: 'School Fees', path: '/school-fees' },
  { name: 'Policy', path: '/school-policy' },
  { name: 'Admissions', path: '/admissions' },
  { name: 'Contact', path: '/contact' },
  { name: 'Student Portal', path: '/student/login' },
];

export const Navbar = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const location = useLocation();

  return (
    <nav className="glass-nav">
      <div className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-[72px] items-center justify-between">
            <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="Harding Secondary School home">
              <img
                src="/Logo/logo.png"
                alt=""
                className="h-12 w-12 shrink-0 object-contain"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
              <div className="leading-none">
                <span className="block text-[17px] font-bold tracking-tight text-gray-900 sm:text-[19px]">
                  Harding
                </span>
                <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.18em] text-school-primary sm:text-[11px]">
                  Secondary School
                </span>
              </div>
            </Link>

            <div className="hidden items-center gap-5 md:flex">
              <div className="text-right leading-tight">
                <p className="text-xs font-semibold text-gray-400">Porro Pergite</p>
                <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.12em] text-gray-500">Ever Forward</p>
              </div>
              <Link
                to="/student/login"
                className="rounded-lg bg-school-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-green-800"
              >
                Student Portal
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="rounded-lg p-2 text-gray-600 transition-colors hover:bg-green-50 hover:text-school-primary md:hidden"
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {isOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </div>

      <div className="hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-12 items-center justify-between gap-1">
            {navLinks.filter((link) => link.path !== '/student/login').map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  "relative flex h-12 shrink-0 items-center px-2.5 text-[13px] font-semibold transition-colors",
                  location.pathname === link.path
                    ? "text-school-primary after:absolute after:inset-x-2.5 after:bottom-0 after:h-0.5 after:bg-school-primary"
                    : "text-gray-600 hover:text-school-primary"
                )}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div id="mobile-navigation" className="border-t border-gray-100 bg-white md:hidden">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "mb-1 block rounded-lg px-3 py-2.5 text-sm font-semibold last:mb-0",
                  location.pathname === link.path
                    ? "text-school-primary bg-green-50"
                    : "text-gray-600 hover:text-school-primary hover:bg-gray-50"
                )}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};
