import { Link } from 'react-router-dom';
import { Home, AlertTriangle } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const NotFound = () => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <AlertTriangle className="h-8 w-8" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-widest text-brand-600">Error 404</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">Page Not Found</h1>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link to="/" className="btn-primary mt-6">
          <Home className="h-4 w-4" />
          Back to Home
        </Link>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
