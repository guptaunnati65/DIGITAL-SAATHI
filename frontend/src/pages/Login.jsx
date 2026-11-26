import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

export const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);
  const { login, getDashboardPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      toast.error('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await login(formData);
      toast.success(`Welcome back, ${data.user.name}!`);
      const redirectTo = location.state?.from?.pathname || getDashboardPath(data.user.role);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Invalid login credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md">
          <div className="card p-8">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <LogIn className="h-6 w-6" />
              </div>
              <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Welcome Back</h1>
              <p className="mt-1 text-sm text-slate-500">
                Sign in to your Student or Volunteer account
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="label-text" htmlFor="email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="you@university.edu"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="label-text" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Enter your password"
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {submitting ? 'Signing in...' : 'Sign In'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-center text-sm">
              <p className="text-slate-600">
                New student?{' '}
                <Link to="/register" className="font-semibold text-brand-600 hover:underline">
                  Register as Student
                </Link>
              </p>
              <p className="text-slate-600">
                Want to mentor peers?{' '}
                <Link to="/register/volunteer" className="font-semibold text-teal-600 hover:underline">
                  Register as Volunteer
                </Link>
              </p>
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-brand-600"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Administrator Login
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Login;
