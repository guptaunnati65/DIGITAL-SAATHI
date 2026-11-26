import { useEffect, useState, useCallback } from 'react';
import { Star, Trash2, MessageSquareWarning } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { adminService } from '../services/requestService';
import { extractErrorMessage } from '../services/api';

export const ManageFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [ratingFilter, setRatingFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadFeedback = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getFeedback({
        rating: ratingFilter === 'All' ? undefined : ratingFilter,
        page,
        limit: 10,
      });
      setFeedbacks(data.feedbacks || []);
      setPagination(data.pagination || null);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to load feedback.'));
    } finally {
      setLoading(false);
    }
  }, [ratingFilter, page]);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this feedback entry? Volunteer ratings will be recalculated.')) return;
    try {
      await adminService.deleteFeedback(id);
      toast.success('Feedback removed.');
      loadFeedback();
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to remove feedback.'));
    }
  };

  return (
    <DashboardLayout
      title="Manage Feedback"
      subtitle="Review student ratings and moderate feedback comments"
    >
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {['All', '5', '4', '3', '2', '1'].map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => {
              setRatingFilter(val);
              setPage(1);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              ratingFilter === val
                ? 'bg-brand-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {val === 'All' ? 'All Ratings' : `${val} ★`}
          </button>
        ))}
      </div>

      {loading ? (
        <Loading message="Loading platform feedback..." />
      ) : feedbacks.length === 0 ? (
        <EmptyState
          title="No feedback entries found"
          description="Feedback submitted by students will appear here for moderation."
          icon={MessageSquareWarning}
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {feedbacks.map((fb) => (
              <div key={fb._id} className="card flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {fb.request?.title || 'Completed Request'}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        From <strong>{fb.student?.name}</strong> &rarr; Volunteer{' '}
                        <strong>{fb.volunteer?.name}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: fb.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-slate-700">{fb.comment}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs text-slate-400">
                    {new Date(fb.createdAt).toLocaleString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(fb._id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </DashboardLayout>
  );
};

export default ManageFeedback;
