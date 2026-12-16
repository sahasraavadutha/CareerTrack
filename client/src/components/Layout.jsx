import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const LINKS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/applications', label: 'Applications', end: true },
  { to: '/applications/new', label: 'Add application' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen md:flex">
      <header className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white md:hidden">
        <Link to="/" className="font-bold">CareerTrack</Link>
        <button className="cursor-pointer rounded border border-slate-600 px-3 py-1 text-sm" aria-expanded={open} onClick={() => setOpen(!open)}>
          Menu
        </button>
      </header>

      <aside className={`${open ? 'flex' : 'hidden'} flex-col bg-slate-900 p-4 text-slate-300 md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0`}>
        <Link to="/" className="mb-8 hidden px-3 text-xl font-bold text-white md:block">CareerTrack</Link>
        <nav className="space-y-1">
          {LINKS.map(({ to, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-6 border-t border-slate-700 px-3 pt-4 md:mt-auto">
          <p className="truncate text-sm font-medium text-white">{user.name}</p>
          <p className="truncate text-xs">{user.email}</p>
          <button className="mt-3 cursor-pointer text-sm hover:text-white" onClick={logout}>Log out</button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
