import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

function NavLink({
  to,
  label,
  icon,
  compact,
}: {
  to: string;
  label: string;
  icon: ReactNode;
  compact: boolean;
}) {
  const { pathname } = useLocation();
  const active = pathname === to || pathname.startsWith(to + '/');

  return (
    <Link
      to={to}
      className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-all ${
        active
          ? 'bg-acid-100 text-acid-700 border border-acid-300'
          : 'text-ink-300 hover:text-ink-100 hover:bg-acid-50'
      } ${compact ? 'justify-center' : 'gap-2.5'}`}
      title={label}
    >
      <span className="text-base">{icon}</span>
      {!compact && label}
    </Link>
  );
}

export function DashboardLayout({ children }: Props) {
  const [navOpen, setNavOpen] = useState(true);

  return (
    <div className="min-h-screen bg-ink-950">
      {!navOpen && (
        <button
          className="fixed inset-0 z-30 bg-black/20 lg:hidden"
          onClick={() => setNavOpen(false)}
          aria-label="Cerrar menu"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-acid-200 bg-white/95 backdrop-blur-sm transition-all duration-200 ${
          navOpen ? 'w-56 translate-x-0' : 'w-16 -translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-acid-200 px-3">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-acid-100 border border-acid-200">
              <svg className="h-3.5 w-3.5 text-acid-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h10" />
              </svg>
            </div>
            {navOpen && <span className="font-semibold text-ink-100 tracking-tight">Panel ISES</span>}
          </div>
          <button
            className="ui-control rounded-md p-1.5 text-ink-300 hover:text-ink-100"
            onClick={() => setNavOpen((prev) => !prev)}
            aria-label={navOpen ? 'Cerrar menu' : 'Abrir menu'}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {navOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          <NavLink
            to="/bundles"
            label="Lotes"
            compact={!navOpen}
            icon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            }
          />
        </nav>

        <div className="border-t border-acid-200 p-4">
          {navOpen && <p className="text-[10px] font-mono text-ink-400">v1.0.0 - enterprise-etl</p>}
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-acid-200 bg-white/95 px-4 backdrop-blur-sm">
        <button
          className="ui-control rounded-md p-1.5 text-ink-300 hover:text-ink-100"
          onClick={() => setNavOpen((prev) => !prev)}
          aria-label={navOpen ? 'Cerrar menu' : 'Abrir menu'}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {navOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
        {/* <span className="font-semibold text-ink-100 tracking-tight">Panel ETL</span> */}
      </header>

      <main className={`transition-all duration-200 ${navOpen ? 'lg:pl-56' : 'lg:pl-16'}`}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="min-h-screen p-5 sm:p-8"
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
}
