import { useEffect, useState } from 'react';
import { Save, Star, Award } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import { feedbackService } from '../services/requestService';
import { extractErrorMessage } from '../services/api';

const AVAILABILITY_OPTIONS = [
  'Flexible',
  'Weekdays (Morning)',
  'Weekdays (Evening)',
  'Weekends Only',
  'Daily After 5 PM',
  'Currently Busy',
];

export const VolunteerProfile = () => {
  const { user, updateUserLocal } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    department: '',
    skills: '',
    availability: 'Flexible',
    bio: '',
  });
  const [stats, setStats] = useState({});
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [profileRes, fbRes] = await Promise.all([
          authService.getProfile(),
          feedbackService.getMyFeedback({ limit: 5 }),
        ]);
        const u = profileRes.user;
        setFormData({
          name: u.name || '',
          phone: u.phone || '',
          department: u.department || '',
          skills: (u.skills || []).join(', '),
          availability: u.availability || 'Flexible',
          bio: u.bio || '',
        });
        setStats(profileRes.stats || {});
        setFeedbacks(fbRes.feedbacks || []);
      } catch (error) {
        toast.error(extractErrorMessage(error, 'Failed to load volunteer profile.'));
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await authService.updateProfile(formData);
      updateUserLocal(data.user);
      toast.success('Volunteer profile updated!');
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to save changes.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Volunteer Profile & Skills"
      subtitle="Keep your expertise and availability updated for students"
    >
      {loading ? (
        <Loading message="Loading volunteer profile..." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <form onSubmit={handleSave} className="card space-y-4 lg:col-span-2">
            <h2 className="text-lg font-bold text-slate-900">Edit Volunteer Details</h2>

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

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Department / Year</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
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
              <label className="label-text">Skills (comma separated)</label>
              <input
                type="text"
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                placeholder="Python, React, MongoDB, Career Mentorship"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Bio / Mentoring Focus</label>
              <textarea
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="input-field"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>

          <div className="space-y-6">
            <div className="card">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Volunteer Reputation</p>
                  <p className="text-lg font-extrabold text-slate-900">
                    {user?.averageRating > 0 ? `${user.averageRating} ★` : 'No ratings yet'}
                  </p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-center">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-lg font-bold text-slate-900">{stats.completedRequests || 0}</p>
                  <p className="text-[11px] text-slate-500">Completed</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-lg font-bold text-slate-900">{user?.totalRatings || 0}</p>
                  <p className="text-[11px] text-slate-500">Reviews</p>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-sm font-bold text-slate-900">Latest Ratings</h3>
              {feedbacks.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">No student reviews received yet.</p>
              ) : (
                <div className="mt-3 space-y-3">
                  {feedbacks.map((fb) => (
                    <div key={fb._id} className="rounded-xl bg-slate-50 p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">{fb.student?.name}</span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-500">
                          {fb.rating} <Star className="h-3 w-3 fill-current" />
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{fb.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default VolunteerProfile;
