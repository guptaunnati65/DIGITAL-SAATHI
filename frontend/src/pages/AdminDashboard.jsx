import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  FolderKanban,
  Clock,
  CheckCircle2,
  XCircle,
  Handshake,
  Star,
  TrendingUp,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import { adminService } from '../services/requestService';
import { extractErrorMessage } from '../services/api';

const STATUS_COLORS = {
  Pending: '#f59e0b',
  Accepted: '#0ea5e9',
  'In Progress': '#6366f1',
  Completed: '#10b981',
  Cancelled: '#f43f5e',
};

export const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const res = await adminService.getDashboard();
        setData(res);
      } catch (error) {
        toast.error(extractErrorMessage(error, 'Failed to load admin analytics.'));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Admin Dashboard" subtitle="Platform overview and analytics">
        <Loading message="Aggregating platform metrics..." />
      </DashboardLayout>
    );
  }

  const stats = data?.stats || {};
  const charts = data?.charts || {
    requestsByCategory: [],
    statusDistribution: [],
    monthlyTrends: [],
  };
  const recentActivities = data?.recentActivities || [];

  const maxCategoryCount = Math.max(
    1,
    ...(charts.requestsByCategory || []).map((item) => item.count)
  );
  const maxTrendCount = Math.max(
    1,
    ...(charts.monthlyTrends || []).map((item) => Math.max(item.total, item.completed))
  );

  const statCards = [
    { label: 'Total Users', value: stats.totalUsers || 0, icon: Users, tone: 'bg-brand-50 text-brand-600' },
    { label: 'Total Volunteers', value: stats.totalVolunteers || 0, icon: UserCheck, tone: 'bg-teal-50 text-teal-600' },
    { label: 'Total Requests', value: stats.totalRequests || 0, icon: FolderKanban, tone: 'bg-indigo-50 text-indigo-600' },
    { label: 'Pending Requests', value: stats.pendingRequests || 0, icon: Clock, tone: 'bg-amber-50 text-amber-600' },
    { label: 'Accepted Requests', value: stats.acceptedRequests || 0, icon: Handshake, tone: 'bg-sky-50 text-sky-600' },
    { label: 'Completed Requests', value: stats.completedRequests || 0, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600' },
    { label: 'Cancelled Requests', value: stats.cancelledRequests || 0, icon: XCircle, tone: 'bg-rose-50 text-rose-600' },
    {
      label: 'Avg Platform Rating',
      value: stats.averageRating ? `${stats.averageRating} ★` : 'N/A',
      icon: Star,
      tone: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <DashboardLayout
      title="Admin Dashboard"
      subtitle="Monitor users, volunteers, help request analytics, and platform health"
      actions={
        <Link to="/admin/requests" className="btn-primary py-2">
          Manage Requests
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Metric Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="card flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-slate-500">{card.label}</p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">{card.value}</p>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Chart 1: Requests by Category */}
          <div className="card">
            <h2 className="text-base font-bold text-slate-900">Requests by Category</h2>
            <p className="text-xs text-slate-500">Distribution across support areas</p>

            {charts.requestsByCategory.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-400">No request data yet.</p>
            ) : (
              <div className="mt-5 space-y-3.5">
                {charts.requestsByCategory.map((item) => {
                  const pct = Math.round((item.count / maxCategoryCount) * 100);
                  return (
                    <div key={item.category}>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="font-medium text-slate-700">{item.category}</span>
                        <span className="font-bold text-slate-900">{item.count}</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-teal-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Chart 2: Completion Statistics */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Completion Statistics</h2>
                <p className="text-xs text-slate-500">Status breakdown & resolution rate</p>
              </div>
              <span className="rounded-xl bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
                {stats.completionRate || 0}% Done
              </span>
            </div>

            <div className="mt-5">
              <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
                {charts.statusDistribution.map((item) => {
                  const total = stats.totalRequests || 1;
                  const pct = (item.count / total) * 100;
                  if (pct === 0) return null;
                  return (
                    <div
                      key={item.status}
                      title={`${item.status}: ${item.count}`}
                      style={{
                        width: `${pct}%`,
                        backgroundColor: STATUS_COLORS[item.status] || '#94a3b8',
                      }}
                    />
                  );
                })}
              </div>

              <div className="mt-5 space-y-2.5">
                {charts.statusDistribution.map((item) => (
                  <div key={item.status} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: STATUS_COLORS[item.status] || '#94a3b8' }}
                      />
                      <span className="font-medium text-slate-700">{item.status}</span>
                    </div>
                    <span className="font-bold text-slate-900">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chart 3: Monthly Request Trends */}
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Monthly Request Trends</h2>
                <p className="text-xs text-slate-500">Created vs completed (last 6 months)</p>
              </div>
              <TrendingUp className="h-4 w-4 text-brand-600" />
            </div>

            <div className="mt-6 flex h-44 items-end justify-between gap-2 border-b border-slate-100 pb-2">
              {charts.monthlyTrends.map((m) => {
                const totalHeight = Math.max(6, Math.round((m.total / maxTrendCount) * 100));
                const compHeight = Math.max(
                  m.completed > 0 ? 6 : 0,
                  Math.round((m.completed / maxTrendCount) * 100)
                );
                return (
                  <div key={m.label} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex h-32 w-full items-end justify-center gap-1">
                      <div
                        title={`Total: ${m.total}`}
                        className="w-3 rounded-t-md bg-brand-500 transition-all"
                        style={{ height: `${m.total === 0 ? 4 : totalHeight}%` }}
                      />
                      <div
                        title={`Completed: ${m.completed}`}
                        className="w-3 rounded-t-md bg-emerald-500 transition-all"
                        style={{ height: `${m.completed === 0 ? 2 : compHeight}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-slate-500">{m.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-center gap-5 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-brand-500" /> Total
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Completed
              </span>
            </div>
          </div>
        </div>

        {/* Recent Activities Table */}
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Platform Activities</h2>
              <p className="text-xs text-slate-500">Latest help request updates across the campus</p>
            </div>
            <Link to="/admin/requests" className="text-xs font-semibold text-brand-600 hover:underline">
              View all requests &rarr;
            </Link>
          </div>

          {recentActivities.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No recent activities recorded.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold uppercase text-slate-400">
                    <th className="py-3 pr-4">Request</th>
                    <th className="py-3 pr-4">Student</th>
                    <th className="py-3 pr-4">Volunteer</th>
                    <th className="py-3 pr-4">Category</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentActivities.map((act) => (
                    <tr key={act._id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4 font-semibold text-slate-900">
                        <Link to={`/requests/${act._id}`} className="hover:text-brand-600">
                          {act.title}
                        </Link>
                      </td>
                      <td className="py-3 pr-4 text-slate-600">{act.student?.name || '—'}</td>
                      <td className="py-3 pr-4 text-slate-600">{act.volunteer?.name || 'Unassigned'}</td>
                      <td className="py-3 pr-4 text-xs text-slate-600">{act.category}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={act.status} />
                      </td>
                      <td className="py-3 text-xs text-slate-400">
                        {new Date(act.updatedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
