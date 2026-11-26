import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HandHelping,
  CheckCircle2,
  Clock,
  Star,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import RequestCard from '../components/RequestCard';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { volunteerService, feedbackService } from '../services/requestService';
import { extractErrorMessage } from '../services/api';

export const VolunteerDashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState({ total: 0, Accepted: 0, 'In Progress': 0, Completed: 0 });
  const [availablePreview, setAvailablePreview] = useState([]);
  const [recentFeedback, setRecentFeedback] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [myRes, availRes, fbRes] = await Promise.all([
          volunteerService.getMyAcceptedRequests({ limit: 4 }),
          volunteerService.getAvailableRequests({ limit: 4 }),
          feedbackService.getMyFeedback({ limit: 3 }),
        ]);
        if (myRes.summary) setSummary(myRes.summary);
        setAvailablePreview(availRes.requests || []);
        setRecentFeedback(fbRes.feedbacks || []);
      } catch (error) {
        toast.error(extractErrorMessage(error, 'Failed to load volunteer dashboard.'));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const handleQuickAccept = async (id) => {
    try {
      await volunteerService.acceptRequest(id);
      toast.success('Request accepted!');
      setAvailablePreview((prev) => prev.filter((item) => item._id !== id));
      setSummary((prev) => ({
        ...prev,
        total: prev.total + 1,
        Accepted: prev.Accepted + 1,
      }));
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Could not accept request.'));
    }
  };

  const statCards = [
    {
      label: 'Accepted / Pending Work',
      value: summary.Accepted,
      icon: HandHelping,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'In Progress',
      value: summary['In Progress'],
      icon: Clock,
      tone: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Completed Helps',
      value: summary.Completed,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Average Rating',
      value: user?.averageRating ? `${user.averageRating} ★` : 'New',
      icon: Star,
      tone: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <DashboardLayout
      title={`Saathi Hub — ${user?.name || 'Volunteer'}`}
      subtitle="Browse pending student requests, update ongoing sessions, and view ratings"
      actions={
        <Link to="/volunteer/available-requests" className="btn-primary py-2">
          <Sparkles className="h-4 w-4" />
          Browse Requests
        </Link>
      }
    >
      {loading ? (
        <Loading message="Loading volunteer workspace..." />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="card flex items-center justify-between p-5">
                  <div>
                    <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                    <p className="mt-1 text-2xl font-extrabold text-slate-900">{stat.value}</p>
                  </div>
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.tone}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Available Help Requests</h2>
                <Link
                  to="/volunteer/available-requests"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline"
                >
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {availablePreview.length === 0 ? (
                <EmptyState
                  title="No pending requests right now"
                  description="Check back soon or review your currently accepted requests."
                  action={
                    <Link to="/volunteer/accepted-requests" className="btn-secondary">
                      View My Accepted Requests
                    </Link>
                  }
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {availablePreview.map((req) => (
                    <RequestCard
                      key={req._id}
                      request={req}
                      showVolunteer={false}
                      actions={
                        <button
                          type="button"
                          onClick={() => handleQuickAccept(req._id)}
                          className="rounded-lg bg-brand-600 px-3 py-1 text-xs font-semibold text-white hover:bg-brand-700"
                        >
                          Accept
                        </button>
                      }
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">Recent Student Feedback</h2>
                <Link to="/feedback" className="text-xs font-semibold text-brand-600 hover:underline">
                  All reviews
                </Link>
              </div>

              {recentFeedback.length === 0 ? (
                <div className="card text-center py-8">
                  <p className="text-sm text-slate-500">
                    Complete a request to receive ratings and feedback from students.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentFeedback.map((fb) => (
                    <div key={fb._id} className="card p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-slate-900">{fb.student?.name}</p>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                          {fb.rating} ★
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-brand-600">{fb.request?.title}</p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600">{fb.comment}</p>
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

export default VolunteerDashboard;
