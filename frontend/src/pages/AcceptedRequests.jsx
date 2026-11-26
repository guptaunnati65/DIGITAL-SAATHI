import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Play, CheckCircle2, Route } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import RequestCard from '../components/RequestCard';
import EmptyState from '../components/EmptyState';
import Pagination from '../components/Pagination';
import { volunteerService } from '../services/requestService';
import { extractErrorMessage } from '../services/api';

export const AcceptedRequests = () => {
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const loadMyAccepted = useCallback(async () => {
    setLoading(true);
    try {
      const data = await volunteerService.getMyAcceptedRequests({
        status: statusFilter,
        page,
        limit: 8,
      });
      setRequests(data.requests || []);
      setPagination(data.pagination || null);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to load your accepted requests.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    loadMyAccepted();
  }, [loadMyAccepted]);

  const handleStatusChange = async (id, nextStatus) => {
    setUpdatingId(id);
    try {
      await volunteerService.updateRequestStatus(id, { status: nextStatus });
      toast.success(`Request marked as ${nextStatus}!`);
      loadMyAccepted();
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Unable to update status.'));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <DashboardLayout
      title="My Accepted Requests"
      subtitle="Update progress milestones and mark sessions completed once resolved"
      actions={
        <Link to="/volunteer/available-requests" className="btn-secondary py-2">
          Find More Requests
        </Link>
      }
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {['All', 'Accepted', 'In Progress', 'Completed'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => {
              setStatusFilter(tab);
              setPage(1);
            }}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              statusFilter === tab
                ? 'bg-brand-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <Loading message="Loading assigned tasks..." />
      ) : requests.length === 0 ? (
        <EmptyState
          title="No assigned requests in this category"
          description="Visit Available Requests to accept a student help request."
          action={
            <Link to="/volunteer/available-requests" className="btn-primary">
              Browse Available Requests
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
                showVolunteer={false}
                actions={
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/track-request/${req._id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                    >
                      <Route className="h-3 w-3" />
                      Timeline
                    </Link>

                    {req.status === 'Accepted' && (
                      <button
                        type="button"
                        disabled={updatingId === req._id}
                        onClick={() => handleStatusChange(req._id, 'In Progress')}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Play className="h-3 w-3" />
                        Start Progress
                      </button>
                    )}

                    {['Accepted', 'In Progress'].includes(req.status) && (
                      <button
                        type="button"
                        disabled={updatingId === req._id}
                        onClick={() => handleStatusChange(req._id, 'Completed')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3 w-3" />
                        Complete
                      </button>
                    )}
                  </div>
                }
              />
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </DashboardLayout>
  );
};

export default AcceptedRequests;
