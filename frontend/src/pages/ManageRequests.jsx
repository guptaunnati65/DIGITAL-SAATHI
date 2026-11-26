import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Trash2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import {
  adminService,
  REQUEST_CATEGORIES,
  REQUEST_STATUSES,
} from '../services/requestService';
import { extractErrorMessage } from '../services/api';

export const ManageRequests = () => {
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'All',
    category: 'All',
    search: '',
    page: 1,
  });

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getRequests({
        ...filters,
        limit: 10,
      });
      setRequests(data.requests || []);
      setPagination(data.pagination || null);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to load help requests.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this help request permanently? This action cannot be undone.')) return;
    try {
      await adminService.deleteRequest(id);
      toast.success('Help request deleted.');
      loadRequests();
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to delete request.'));
    }
  };

  return (
    <DashboardLayout
      title="Manage Help Requests"
      subtitle="Monitor every request across the platform and remove inappropriate submissions"
    >
      <div className="card mb-6 p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              placeholder="Search request titles or descriptions..."
              className="input-field pl-10"
            />
          </div>

          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
            className="input-field"
          >
            <option value="All">All Statuses</option>
            {REQUEST_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}
            className="input-field"
          >
            <option value="All">All Categories</option>
            {REQUEST_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Loading message="Loading all help requests..." />
      ) : requests.length === 0 ? (
        <EmptyState title="No requests found" description="No help requests match the selected filters." />
      ) : (
        <>
          <div className="card overflow-x-auto p-0">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Title</th>
                  <th className="px-6 py-3.5">Student</th>
                  <th className="px-6 py-3.5">Volunteer</th>
                  <th className="px-6 py-3.5">Priority</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((req) => (
                  <tr key={req._id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">{req.title}</p>
                      <p className="text-xs text-slate-500">{req.category}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-700">{req.student?.name || '—'}</td>
                    <td className="px-6 py-4 text-slate-600">{req.volunteer?.name || 'Unassigned'}</td>
                    <td className="px-6 py-4">
                      <StatusBadge priority={req.priority} />
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/requests/${req._id}`}
                          className="rounded-lg bg-slate-100 p-2 text-slate-700 hover:bg-slate-200"
                          title="Inspect Request"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(req._id)}
                          className="rounded-lg bg-rose-50 p-2 text-rose-600 hover:bg-rose-100"
                          title="Delete Request"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            pagination={pagination}
            onPageChange={(nextPage) => setFilters({ ...filters, page: nextPage })}
          />
        </>
      )}
    </DashboardLayout>
  );
};

export default ManageRequests;
