import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search, XCircle, Star, Route } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import RequestCard from '../components/RequestCard';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import {
  requestService,
  REQUEST_CATEGORIES,
  REQUEST_STATUSES,
} from '../services/requestService';
import { extractErrorMessage } from '../services/api';

export const MyRequests = () => {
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
      const data = await requestService.getMyRequests({
        ...filters,
        limit: 8,
      });
      setRequests(data.requests || []);
      setPagination(data.pagination || null);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to load your requests.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this pending request?')) return;
    try {
      await requestService.updateRequest(id, { status: 'Cancelled' });
      toast.success('Request cancelled.');
      loadRequests();
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Unable to cancel request.'));
    }
  };

  return (
    <DashboardLayout
      title="My Help Requests"
      subtitle="View, filter, cancel pending requests, or submit feedback on completed ones"
      actions={
        <Link to="/student/create-request" className="btn-primary py-2">
          <PlusCircle className="h-4 w-4" />
          Create Request
        </Link>
      }
    >
      <div className="card mb-6 p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              placeholder="Search by title or description..."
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
        <Loading message="Fetching your requests..." />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No matching requests found"
          description="Try clearing your filters or create a new help request."
          action={
            <Link to="/student/create-request" className="btn-primary">
              <PlusCircle className="h-4 w-4" />
              Create Request
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {requests.map((req) => (
              <RequestCard
                key={req._id}
                request={req}
                showStudent={false}
                actions={
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/track-request/${req._id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      <Route className="h-3 w-3" />
                      Track
                    </Link>

                    {req.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => handleCancel(req._id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <XCircle className="h-3 w-3" />
                        Cancel
                      </button>
                    )}

                    {req.status === 'Completed' && !req.feedback && (
                      <Link
                        to={`/feedback?requestId=${req._id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                      >
                        <Star className="h-3 w-3" />
                        Rate Saathi
                      </Link>
                    )}
                  </div>
                }
              />
            ))}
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

export default MyRequests;
