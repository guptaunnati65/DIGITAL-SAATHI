import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  User,
  Star,
  CheckCircle2,
  XCircle,
  Route,
  HandHelping,
  Play,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { requestService, volunteerService } from '../services/requestService';
import { extractErrorMessage } from '../services/api';

export const RequestDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const data = await requestService.getRequestById(id);
      setRequest(data.request);
      setFeedback(data.feedback);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to load request details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleAccept = async () => {
    setBusy(true);
    try {
      await volunteerService.acceptRequest(id);
      toast.success('Request accepted! You are now assigned.');
      loadDetails();
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Unable to accept request.'));
    } finally {
      setBusy(false);
    }
  };

  const handleStatusUpdate = async (status) => {
    setBusy(true);
    try {
      await volunteerService.updateRequestStatus(id, { status });
      toast.success(`Status updated to ${status}`);
      loadDetails();
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Unable to update status.'));
    } finally {
      setBusy(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Cancel this pending request?')) return;
    setBusy(true);
    try {
      await requestService.updateRequest(id, { status: 'Cancelled' });
      toast.success('Request cancelled.');
      loadDetails();
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to cancel request.'));
    } finally {
      setBusy(false);
    }
  };

  const isOwnerStudent =
    user?.role === 'student' && request && String(request.student?._id) === String(user._id);
  const isAssignedVolunteer =
    user?.role === 'volunteer' && request?.volunteer && String(request.volunteer?._id) === String(user._id);

  return (
    <DashboardLayout
      title="Request Details"
      subtitle="Complete breakdown, participant info, and status actions"
      actions={
        <button type="button" onClick={() => navigate(-1)} className="btn-secondary py-2">
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      }
    >
      {loading ? (
        <Loading message="Loading request details..." />
      ) : !request ? (
        <div className="card text-center py-10">
          <p className="text-sm font-medium text-slate-600">Request could not be loaded.</p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-lg bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                  {request.category}
                </span>
                <div className="flex items-center gap-2">
                  <StatusBadge priority={request.priority} />
                  <StatusBadge status={request.status} />
                </div>
              </div>

              <h2 className="mt-4 text-xl font-extrabold text-slate-900">{request.title}</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {request.description}
              </p>

              {request.additionalInstructions && (
                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Additional Instructions
                  </p>
                  <p className="mt-1 text-sm text-slate-700">{request.additionalInstructions}</p>
                </div>
              )}

              {request.requiredSkills?.length > 0 && (
                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Required Skills
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {request.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                <Link to={`/track-request/${request._id}`} className="btn-secondary">
                  <Route className="h-4 w-4 text-brand-600" />
                  View Live Timeline
                </Link>

                {user?.role === 'volunteer' && request.status === 'Pending' && !request.volunteer && (
                  <button type="button" disabled={busy} onClick={handleAccept} className="btn-primary">
                    <HandHelping className="h-4 w-4" />
                    Accept This Request
                  </button>
                )}

                {isAssignedVolunteer && request.status === 'Accepted' && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStatusUpdate('In Progress')}
                    className="btn-primary"
                  >
                    <Play className="h-4 w-4" />
                    Start Progress
                  </button>
                )}

                {isAssignedVolunteer && ['Accepted', 'In Progress'].includes(request.status) && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleStatusUpdate('Completed')}
                    className="btn-primary bg-emerald-600 hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mark Completed
                  </button>
                )}

                {isOwnerStudent && request.status === 'Pending' && (
                  <button type="button" disabled={busy} onClick={handleCancel} className="btn-danger">
                    <XCircle className="h-4 w-4" />
                    Cancel Request
                  </button>
                )}

                {isOwnerStudent && request.status === 'Completed' && !feedback && (
                  <Link to={`/feedback?requestId=${request._id}`} className="btn-primary">
                    <Star className="h-4 w-4" />
                    Submit Feedback
                  </Link>
                )}
              </div>
            </div>

            {feedback && (
              <div className="card border-emerald-200 bg-emerald-50/40">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900">Student Feedback</h3>
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: feedback.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-sm text-slate-700">{feedback.comment}</p>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="card space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Request Info</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2.5 text-slate-700">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <span>{request.location}</span>
                </div>
                <div className="flex items-center gap-2.5 text-slate-700">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>
                    Preferred:{' '}
                    {request.preferredDate
                      ? new Date(request.preferredDate).toLocaleDateString()
                      : 'Flexible'}
                  </span>
                </div>
                <div className="text-xs text-slate-500">
                  Request ID: <span className="font-mono text-slate-700">{request._id}</span>
                </div>
              </div>
            </div>

            <div className="card space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Student</h3>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 font-bold text-brand-700">
                  {request.student?.name?.charAt(0) || 'S'}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{request.student?.name}</p>
                  <p className="text-xs text-slate-500">{request.student?.department || 'Student'}</p>
                </div>
              </div>
              {request.student?.email && (
                <p className="text-xs text-slate-600">Email: {request.student.email}</p>
              )}
              {request.student?.phone && (
                <p className="text-xs text-slate-600">Phone: {request.student.phone}</p>
              )}
            </div>

            <div className="card space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Assigned Volunteer
              </h3>
              {request.volunteer ? (
                <>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-50 font-bold text-teal-700">
                      <User className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{request.volunteer.name}</p>
                      <p className="text-xs text-slate-500">
                        {request.volunteer.averageRating > 0
                          ? `${request.volunteer.averageRating} ★ (${request.volunteer.totalRatings} reviews)`
                          : 'Verified Digital Saathi'}
                      </p>
                    </div>
                  </div>
                  {request.volunteer.email && (
                    <p className="text-xs text-slate-600">Email: {request.volunteer.email}</p>
                  )}
                  {request.volunteer.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {request.volunteer.skills.map((s) => (
                        <span
                          key={s}
                          className="rounded bg-teal-50 px-2 py-0.5 text-[11px] font-medium text-teal-700"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-sm text-slate-500">No volunteer assigned yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default RequestDetails;
