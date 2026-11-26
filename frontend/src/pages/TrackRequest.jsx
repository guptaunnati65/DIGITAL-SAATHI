import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Search,
  UserCheck,
  Sparkles,
  XCircle,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { requestService, volunteerService } from '../services/requestService';
import { extractErrorMessage } from '../services/api';

const MILESTONES = ['Pending', 'Accepted', 'In Progress', 'Completed'];

export const TrackRequest = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchId, setSearchId] = useState(id || '');
  const [userRequests, setUserRequests] = useState([]);
  const [trackedRequest, setTrackedRequest] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingItem, setLoadingItem] = useState(false);

  const loadSingleRequest = useCallback(async (targetId) => {
    if (!targetId) {
      setTrackedRequest(null);
      return;
    }
    setLoadingItem(true);
    try {
      const data = await requestService.getRequestById(targetId);
      setTrackedRequest(data.request);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Could not find or access that request ID.'));
      setTrackedRequest(null);
    } finally {
      setLoadingItem(false);
    }
  }, []);

  useEffect(() => {
    const fetchOwned = async () => {
      try {
        let data;
        if (user?.role === 'student') {
          data = await requestService.getMyRequests({ limit: 20 });
        } else if (user?.role === 'volunteer') {
          data = await volunteerService.getMyAcceptedRequests({ limit: 20 });
        } else {
          data = await requestService.getRequests({ limit: 20 });
        }
        const list = data.requests || [];
        setUserRequests(list);
        if (!id && list.length > 0) {
          setSearchId(list[0]._id);
          loadSingleRequest(list[0]._id);
        }
      } catch {
        // Handled silently if user has no requests yet
      } finally {
        setLoadingList(false);
      }
    };
    fetchOwned();
  }, [user?.role, id, loadSingleRequest]);

  useEffect(() => {
    if (id) {
      setSearchId(id);
      loadSingleRequest(id);
    }
  }, [id, loadSingleRequest]);

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (!searchId.trim()) return;
    navigate(`/track-request/${searchId.trim()}`);
  };

  const currentStepIndex = trackedRequest ? MILESTONES.indexOf(trackedRequest.status) : -1;

  return (
    <DashboardLayout
      title="Track Help Request"
      subtitle="Monitor real-time status milestones, assigned volunteer, and timeline logs"
    >
      <div className="space-y-6">
        <div className="card p-5">
          <form onSubmit={handleTrackSubmit} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="Paste Request ID to track..."
                className="input-field pl-10 font-mono text-xs sm:text-sm"
              />
            </div>
            <button type="submit" className="btn-primary shrink-0">
              Track Request
            </button>
          </form>

          {!loadingList && userRequests.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Quick Select From Your Requests
              </p>
              <div className="flex flex-wrap gap-2">
                {userRequests.slice(0, 6).map((item) => (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => navigate(`/track-request/${item._id}`)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      trackedRequest?._id === item._id
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {item.title.length > 32 ? `${item.title.slice(0, 32)}...` : item.title}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {loadingItem ? (
          <Loading message="Loading request timeline..." />
        ) : !trackedRequest ? (
          <EmptyState
            title="Select or enter a Request ID to track"
            description="Choose one of your requests above or paste a valid request ID to inspect its timeline."
          />
        ) : (
          <div className="space-y-6">
            <div className="card">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
                <div>
                  <p className="font-mono text-xs text-slate-400">ID: {trackedRequest._id}</p>
                  <h2 className="mt-1 text-xl font-extrabold text-slate-900">
                    {trackedRequest.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Created: {new Date(trackedRequest.createdAt).toLocaleString()} &middot; Last updated:{' '}
                    {new Date(trackedRequest.updatedAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={trackedRequest.status} />
                  <Link to={`/requests/${trackedRequest._id}`} className="btn-secondary py-1.5 text-xs">
                    Full Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Visual Progress Stepper */}
              {trackedRequest.status === 'Cancelled' ? (
                <div className="mt-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-700">
                  <XCircle className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="text-sm font-bold">This request was cancelled</p>
                    <p className="text-xs">No further volunteer action is required.</p>
                  </div>
                </div>
              ) : (
                <div className="mt-6 grid gap-3 sm:grid-cols-4">
                  {MILESTONES.map((step, index) => {
                    const completed = index <= currentStepIndex;
                    const isCurrent = index === currentStepIndex;
                    return (
                      <div
                        key={step}
                        className={`rounded-2xl border p-4 transition ${
                          completed
                            ? 'border-brand-200 bg-brand-50/60'
                            : 'border-slate-200 bg-slate-50/50 opacity-70'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-400">STEP 0{index + 1}</span>
                          {completed ? (
                            <CheckCircle2
                              className={`h-4 w-4 ${isCurrent ? 'text-brand-600' : 'text-emerald-600'}`}
                            />
                          ) : (
                            <Clock className="h-4 w-4 text-slate-400" />
                          )}
                        </div>
                        <p className="mt-2 text-sm font-bold text-slate-900">{step}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Assigned Volunteer
                  </p>
                  <div className="mt-2 flex items-center gap-2.5">
                    <UserCheck className="h-4 w-4 text-teal-600" />
                    <span className="text-sm font-bold text-slate-900">
                      {trackedRequest.volunteer
                        ? trackedRequest.volunteer.name
                        : 'Pending Volunteer Assignment'}
                    </span>
                  </div>
                  {trackedRequest.volunteer?.email && (
                    <p className="mt-1 text-xs text-slate-500">{trackedRequest.volunteer.email}</p>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Category & Mode
                  </p>
                  <div className="mt-2 flex items-center gap-2.5">
                    <Sparkles className="h-4 w-4 text-brand-600" />
                    <span className="text-sm font-bold text-slate-900">
                      {trackedRequest.category} &middot; {trackedRequest.location}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed History Timeline */}
            <div className="card">
              <h3 className="text-base font-bold text-slate-900">Progress Timeline</h3>
              <div className="mt-5 space-y-5 border-l-2 border-brand-200 pl-5">
                {(trackedRequest.statusHistory || []).map((entry, idx) => (
                  <div key={idx} className="relative">
                    <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-brand-600 ring-2 ring-brand-100" />
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={entry.status} />
                      <span className="text-xs text-slate-400">
                        {new Date(entry.updatedAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-700">{entry.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default TrackRequest;
