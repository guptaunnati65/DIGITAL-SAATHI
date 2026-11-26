import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { GraduationCap, Menu, X, LayoutDashboard, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated, logout, getDashboardPath } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    setOpen(false);
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-brand-600' : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-teal-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-slate-900">
              GPU Digital Saathi
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Student Assistance & Volunteering
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About Us
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/track-request" className={navLinkClass}>
              Track Request
            </NavLink>
          )}
          {!isAuthenticated && (
            <NavLink to="/admin/login" className={navLinkClass}>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
              </span>
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link to={getDashboardPath()} className="btn-secondary py-2">
                <LayoutDashboard className="h-4 w-4 text-brand-600" />
                Dashboard
              </Link>
              <button type="button" onClick={handleLogout} className="btn-primary py-2">
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-secondary py-2">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary py-2">
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" onClick={() => setOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about" onClick={() => setOpen(false)} className={navLinkClass}>
              About Us
            </NavLink>
            {isAuthenticated ? (
              <>
                <NavLink to="/track-request" onClick={() => setOpen(false)} className={navLinkClass}>
                  Track Request
                </NavLink>
                <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                  <p className="text-xs font-medium text-slate-500">
                    Signed in as <span className="text-slate-900">{user?.name}</span> ({user?.role})
                  </p>
                  <Link
                    to={getDashboardPath()}
                    onClick={() => setOpen(false)}
                    className="btn-secondary w-full justify-center"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Go to Dashboard
                  </Link>
                  <button type="button" onClick={handleLogout} className="btn-primary w-full justify-center">
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary w-full justify-center">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-primary w-full justify-center">
                  Register as Student
                </Link>
                <Link
                  to="/register/volunteer"
                  onClick={() => setOpen(false)}
                  className="btn-secondary w-full justify-center"
                >
                  Join as Volunteer
                </Link>
                <Link
                  to="/admin/login"
                  onClick={() => setOpen(false)}
                  className="text-center text-xs font-medium text-slate-500 hover:text-brand-600 pt-1"
                >
                  Admin Portal Login
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
