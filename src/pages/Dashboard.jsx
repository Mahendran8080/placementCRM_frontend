import React, { useEffect, useState } from 'react';
import { getDashboardStats } from '../api';
import { Users, Building2, ListChecks, ArrowRight, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await getDashboardStats();
      setStats(response.data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="h-full flex items-center justify-center p-20">
      <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-indigo-600 animate-spin"></div>
    </div>
  );
  
  if (!stats) return <div className="p-8 text-slate-500">Failed to load dashboard data.</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Overview</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Batches" value={stats.totalBatches} icon={Users} color="text-indigo-600" bg="bg-indigo-50" />
        <StatCard title="Total Companies" value={stats.totalCompanies} icon={Building2} color="text-slate-600" bg="bg-slate-100" />
        <StatCard title="Active Discussions" value={stats.statusCounts.Discussion || 0} icon={ListChecks} color="text-amber-600" bg="bg-amber-50" />
        <StatCard title="Conversions" value={stats.statusCounts.Completed || 0} icon={TrendingUp} color="text-emerald-600" bg="bg-emerald-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
        {/* Metric Summary */}
        <div className="lg:col-span-2 card-soft p-6 flex flex-col min-h-[360px]">
          <h2 className="text-sm font-semibold text-slate-900 mb-6">Pipeline Distribution</h2>
          <div className="flex-1 flex items-center justify-center">
             <div className="grid grid-cols-2 gap-8 w-full max-w-md">
                <div className="flex flex-col items-center p-6 border border-slate-100 rounded-xl bg-slate-50/50">
                   <span className="text-3xl font-bold text-slate-700">{stats.statusCounts.Contacted || 0}</span>
                   <span className="text-xs font-medium text-slate-500 uppercase tracking-widest mt-2">Contacted</span>
                </div>
                <div className="flex flex-col items-center p-6 border border-slate-100 rounded-xl bg-slate-50/50">
                   <span className="text-3xl font-bold text-blue-600">{stats.statusCounts.Discussion || 0}</span>
                   <span className="text-xs font-medium text-blue-500 uppercase tracking-widest mt-2">Discussion</span>
                </div>
                <div className="flex flex-col items-center p-6 border border-slate-100 rounded-xl bg-slate-50/50">
                   <span className="text-3xl font-bold text-amber-500">{stats.statusCounts.Scheduled || 0}</span>
                   <span className="text-xs font-medium text-amber-600 uppercase tracking-widest mt-2">Scheduled</span>
                </div>
                <div className="flex flex-col items-center p-6 border border-slate-100 rounded-xl bg-slate-50/50">
                   <span className="text-3xl font-bold text-emerald-600">{stats.statusCounts.Completed || 0}</span>
                   <span className="text-xs font-medium text-emerald-600 uppercase tracking-widest mt-2">Completed</span>
                </div>
             </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card-soft flex flex-col">
          <div className="px-5 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-900">Recent Companies</h2>
          </div>
          <div className="divide-y divide-slate-100 overflow-y-auto flex-1 h-[300px]">
            {stats.recentCompanies.map(company => (
              <Link key={company._id} to={`/companies/${company._id}`} className="block hover:bg-slate-50 transition-colors p-4 group">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">{company.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Batch {company.batchId?.year}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StatusBadge status={company.status} />
                  </div>
                </div>
              </Link>
            ))}
            {stats.recentCompanies.length === 0 && (
              <div className="p-8 text-center text-sm text-slate-500">No recent activity.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const StatusBadge = ({ status }) => {
  const colors = {
    Contacted: 'bg-slate-100 text-slate-600',
    Discussion: 'bg-blue-50 text-blue-600',
    Scheduled: 'bg-amber-50 text-amber-600',
    Completed: 'bg-emerald-50 text-emerald-600'
  };
  
  return (
    <span className={`px-2 py-1 text-[11px] font-medium rounded-md ${colors[status] || colors.Contacted}`}>
      {status}
    </span>
  );
};

const StatCard = ({ title, value, icon: Icon, color, bg }) => (
  <div className="card-soft p-5 flex flex-col">
    <div className="flex items-center gap-3 mb-4">
      <div className={`p-2 rounded-lg ${bg}`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <h3 className="text-sm font-medium text-slate-600">{title}</h3>
    </div>
    <div>
      <p className="text-3xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

export default Dashboard;
