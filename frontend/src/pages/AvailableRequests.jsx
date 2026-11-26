import { useEffect, useState, useCallback } from 'react';
import { Search, HandHelping } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import RequestCard from '../components/RequestCard';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import {
  volunteerService,
  REQUEST_CATEGORIES,
  REQUEST_PRIORITIES,
} from '../services/requestService';
import { extractErrorMessage } from '../services/api';

export const AvailableRequests = () => {
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState(null);
  const [filters, setFilters] = useState({
    category: 'All',
    priority: 'All',
    search: '',
    page: 1,
  });

  const loadAvailable = useCallback(async () => {
    setLoading(true);
    try {
      const data = await volunteerService.getAvailableRequests({
        ...filters,
        limit: 8,
      });
      setRequests(data.requests || []);
      setPagination(data.pagination || null);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to load available requests.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadAvailable();
  }, [loadAvailable]);

  const handleAccept = async (id) => {
    setAcceptingId(id);
    try {
      await volunteerService.acceptRequest(id);
      toast.success('Help request accepted! Added to your Accepted Requests.');
      loadAvailable();
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Unable to accept request.'));
      loadAvailable();
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <DashboardLayout
      title="Available Help Requests"
      subtitle="Open student requests awaiting a volunteer Saathi"
    >
      <div className="card mb-6 p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              placeholder="Search by title, skills, or location..."
              className="input-field pl-10"
            />
          </div>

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

          <select
            value={filters.priority}
            onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}
            className="input-field"
          >
            <option value="All">All Priorities</option>
            {REQUEST_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <Loading message="Finding open student requests..." />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No pending requests match your filters"
          description="Try resetting your category or search filters to view all open requests."
          icon={HandHelping}
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {requests.map((req) => (
              <RequestCard
                key={req._id}
                request={req}
                showVolunteer={false}
                actions={
                  <button
                    type="button"
                    disabled={acceptingId === req._id}
                    onClick={() => handleAccept(req._id)}
                    className="rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                  >
                    {acceptingId === req._id ? 'Accepting...' : 'Accept Request'}
                  </button>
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

export default AvailableRequests;
