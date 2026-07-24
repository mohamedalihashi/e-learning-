import { Link, Outlet } from 'react-router-dom';
import { GraduationCap, Menu } from 'lucide-react';
import { APP_NAME } from '@horseed/shared';
import { Button } from '../ui/button';

export function AppLayout() {
  return (
    <div className="min-h-screen bg-mist text-navy">
      <header className="sticky top-0 z-20 border-b border-navy/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <span className="flex size-10 items-center justify-center rounded-md bg-navy text-white">
              <GraduationCap aria-hidden="true" size={22} />
            </span>
            <span>{APP_NAME}</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <Link to="/courses">Koorsooyin</Link>
            <Link to="/my-learning">Waxbarashadayda</Link>
            <Link to="/about">Nagu saabsan</Link>
            <Link to="/contact">Nala xiriir</Link>
            <Link to="/admin/courses">Admin</Link>
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Link to="/login" className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-mist">
              Gal
            </Link>
            <Link to="/register">
              <Button>Bilow</Button>
            </Link>
          </div>
          <button className="rounded-md p-2 hover:bg-mist md:hidden" aria-label="Fur menu">
            <Menu aria-hidden="true" />
          </button>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="border-t border-navy/10 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 text-sm text-navy/70 sm:px-6 md:grid-cols-3 lg:px-8">
          <p className="font-semibold text-navy">{APP_NAME}</p>
          <p>Baro maanta, hormari mustaqbalkaaga.</p>
          <p className="md:text-right">Privacy Policy · Terms and Conditions</p>
        </div>
      </footer>
    </div>
  );
}
