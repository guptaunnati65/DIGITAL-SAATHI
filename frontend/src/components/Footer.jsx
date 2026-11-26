import { Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-teal-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="text-base font-bold text-slate-900">GPU Digital Saathi</span>
            </Link>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              A centralized student digital assistance and peer-volunteering platform empowering campus
              communities through collaborative academic, technical, and career mentorship.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Platform</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/" className="hover:text-brand-600">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-brand-600">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-brand-600">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link to="/register/volunteer" className="hover:text-brand-600">
                  Volunteer Registration
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Portals</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link to="/login" className="hover:text-brand-600">
                  Student & Volunteer Login
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-brand-600">
                  Admin Login
                </Link>
              </li>
              <li>
                <Link to="/track-request" className="hover:text-brand-600">
                  Track Help Request
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} GPU Digital Saathi. Built for student digital empowerment.</p>
          <p>MERN Stack Production Platform</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
