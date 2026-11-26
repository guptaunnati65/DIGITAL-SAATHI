import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HandHelping, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../services/api';

const AVAILABILITY_OPTIONS = [
  'Flexible',
  'Weekdays (Morning)',
  'Weekdays (Evening)',
  'Weekends Only',
  'Daily After 5 PM',
];

export const VolunteerRegister = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    skills: '',
    availability: 'Flexible',
    bio: '',
    password: '',
    confirmPassword: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    if (!formData.skills.trim()) {
      toast.error('Please list at least one skill or area of expertise.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        department: formData.department,
        skills: formData.skills,
        availability: formData.availability,
        bio: formData.bio,
        password: formData.password,
        role: 'volunteer',
      });
      toast.success('Welcome aboard, Digital Saathi!');
      navigate('/volunteer/dashboard', { replace: true });
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Volunteer registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-xl">
          <div className="card p-8">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
                <HandHelping className="h-6 w-6" />
              </div>
              <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Volunteer Registration</h1>
              <p className="mt-1 text-sm text-slate-500">
                Become a Digital Saathi and help fellow students succeed
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Priya Verma"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="volunteer@university.edu"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Department / Year</label>
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="e.g., CSE 3rd Year"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Skills (comma separated) *</label>
                  <input
                    type="text"
                    required
                    value={formData.skills}
                    onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                    placeholder="Python, React, Resume Review"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Availability</label>
                  <select
                    value={formData.availability}
                    onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                    className="input-field"
                  >
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="label-text">Short Bio</label>
                <textarea
                  rows={2}
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Share how you can help fellow students..."
                  className="input-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Password *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">Confirm Password *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    placeholder="Re-enter password"
                    className="input-field"
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                {submitting ? 'Registering Volunteer...' : 'Register as Volunteer'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex flex-col gap-2 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
              <p>
                Already registered?{' '}
                <Link to="/login" className="font-semibold text-brand-600 hover:underline">
                  Sign in here
                </Link>
              </p>
              <p>
                Need help as a student?{' '}
                <Link to="/register" className="font-semibold text-brand-600 hover:underline">
                  Student Registration
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default VolunteerRegister;
