import { useEffect, useState } from 'react';
import { Save, UserCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import { extractErrorMessage } from '../services/api';

export const Profile = () => {
  const { updateUserLocal } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    bio: '',
    currentPassword: '',
    newPassword: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await authService.getProfile();
        setFormData((prev) => ({
          ...prev,
          name: data.user.name || '',
          email: data.user.email || '',
          phone: data.user.phone || '',
          department: data.user.department || '',
          bio: data.user.bio || '',
        }));
      } catch (error) {
        toast.error(extractErrorMessage(error, 'Failed to load profile.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: formData.name,
        phone: formData.phone,
        department: formData.department,
        bio: formData.bio,
      };
      if (formData.newPassword) {
        payload.currentPassword = formData.currentPassword;
        payload.newPassword = formData.newPassword;
      }
      const data = await authService.updateProfile(payload);
      updateUserLocal(data.user);
      setFormData((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="My Profile" subtitle="Update your personal details and account password">
      {loading ? (
        <Loading message="Loading profile..." />
      ) : (
        <div className="mx-auto max-w-2xl">
          <form onSubmit={handleSubmit} className="card space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                <UserCircle className="h-7 w-7" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">{formData.name}</h2>
                <p className="text-xs text-slate-500">{formData.email}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Phone Number</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="label-text">Department / Program</label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Bio</label>
              <textarea
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="border-t border-slate-100 pt-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Change Password (Optional)
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Current Password</label>
                  <input
                    type="password"
                    value={formData.currentPassword}
                    onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text">New Password</label>
                  <input
                    type="password"
                    minLength={6}
                    value={formData.newPassword}
                    onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Profile;
