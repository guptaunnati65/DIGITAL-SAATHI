import { useEffect, useState, useCallback } from 'react';
import { Search, Star, UserCheck, UserX } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { adminService } from '../services/requestService';
import { extractErrorMessage } from '../services/api';

export const ManageVolunteers = () => {
  const [volunteers, setVolunteers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'All',
    search: '',
    page: 1,
  });

  const loadVolunteers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getVolunteers({
        status: filters.status === 'All' ? undefined : filters.status,
        search: filters.search || undefined,
        page: filters.page,
        limit: 10,
      });
      setVolunteers(data.volunteers || []);
      setPagination(data.pagination || null);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to fetch volunteers.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadVolunteers();
  }, [loadVolunteers]);

  const handleToggle = async (vol) => {
    try {
      await adminService.toggleUserStatus(vol._id, !vol.isActive);
      toast.success(`Volunteer ${!vol.isActive ? 'activated' : 'deactivated'}.`);
      loadVolunteers();
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Unable to change volunteer status.'));
    }
  };

  return (
    <DashboardLayout
      title="Manage Volunteers"
      subtitle="Monitor volunteer skills, completed assists, ratings, and account status"
    >
      <div className="card mb-6 p-4">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              placeholder="Search volunteers by name, email, or skill..."
              className="input-field pl-10"
            />
          </div>

          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
            className="input-field"
          >
            <option value="All">All Volunteers</option>
            <option value="active">Active Only</option>
            <option value="inactive">Deactivated Only</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Loading message="Loading volunteer directory..." />
      ) : volunteers.length === 0 ? (
        <EmptyState title="No volunteers found" description="No volunteer accounts matched your search." />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {volunteers.map((vol) => (
              <div key={vol._id} className="card flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{vol.name}</h3>
                      <p className="text-xs text-slate-500">{vol.email}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {vol.department || 'Volunteer'} &middot; {vol.availability || 'Flexible'}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        vol.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {vol.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  {vol.skills?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {vol.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="flex items-center gap-4 text-xs text-slate-600">
                    <span>
                      Completed: <strong>{vol.completedCount || 0}</strong> / {vol.totalAssigned || 0}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {vol.averageRating > 0 ? `${vol.averageRating} (${vol.totalRatings})` : 'New'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggle(vol)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      vol.isActive
                        ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    }`}
                  >
                    {vol.isActive ? (
                      <>
                        <UserX className="h-3.5 w-3.5" /> Deactivate
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5" /> Activate
                      </>
                    )}
                  </button>
                </div>
              </div>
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

export default ManageVolunteers;
