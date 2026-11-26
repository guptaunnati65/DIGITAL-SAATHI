import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  ClipboardList,
  Clock,
  CheckCircle2,
  Loader,
  Route,
  Star,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import RequestCard from '../components/RequestCard';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { requestService } from '../services/requestService';
import { extractErrorMessage } from '../services/api';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    Pending: 0,
    Accepted: 0,
    'In Progress': 0,
    Completed: 0,
    Cancelled: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await requestService.getMyRequests({ limit: 4, sort: '-createdAt' });
        setRequests(data.requests || []);
        if (data.summary) setSummary(data.summary);
      } catch (error) {
        toast.error(extractErrorMessage(error, 'Failed to load student dashboard.'));
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const statCards = [
    {
      label: 'Total Requests',
      value: summary.total,
      icon: ClipboardList,
      tone: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Pending',
      value: summary.Pending,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Active / In Progress',
      value: (summary.Accepted || 0) + (summary['In Progress'] || 0),
      icon: Loader,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Completed',
      value: summary.Completed,
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600',
    },
  ];

  return (
    <DashboardLayout
      title={`Welcome, ${user?.name || 'Student'}`}
      subtitle="Manage your help requests, track live progress, and rate volunteers"
      actions={
        <Link to="/student/create-request" className="btn-primary py-2">
          <PlusCircle className="h-4 w-4" />
          New Request
        </Link>
      }
    >
      {loading ? (
        <Loading message="Loading your dashboard..." />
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

          <div className="grid gap-4 md:grid-cols-3">
            <Link
              to="/student/create-request"
              className="card flex items-center gap-4 border-brand-100 transition hover:border-brand-300 hover:shadow-elevated"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
                <PlusCircle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Create Help Request</h3>
                <p className="text-xs text-slate-500">Ask for academic, tech, or career assistance</p>
              </div>
            </Link>

            <Link
              to="/track-request"
              className="card flex items-center gap-4 transition hover:border-brand-300 hover:shadow-elevated"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <Route className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Track Request Status</h3>
                <p className="text-xs text-slate-500">View live milestones and timeline history</p>
              </div>
            </Link>

            <Link
              to="/feedback"
              className="card flex items-center gap-4 transition hover:border-brand-300 hover:shadow-elevated"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Star className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Submit Feedback</h3>
                <p className="text-xs text-slate-500">Rate completed sessions and thank your Saathi</p>
              </div>
            </Link>
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Recent Help Requests</h2>
              <Link to="/student/my-requests" className="text-sm font-semibold text-brand-600 hover:underline">
                View all &rarr;
              </Link>
            </div>

            {requests.length === 0 ? (
              <EmptyState
                title="No help requests yet"
                description="Submit your first request and connect with a student volunteer."
                action={
                  <Link to="/student/create-request" className="btn-primary">
                    <PlusCircle className="h-4 w-4" />
                    Create Your First Request
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {requests.map((req) => (
                  <RequestCard
                    key={req._id}
                    request={req}
                    showStudent={false}
                    actions={
                      <Link
                        to={`/track-request/${req._id}`}
                        className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                      >
                        Track
                      </Link>
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default StudentDashboard;
