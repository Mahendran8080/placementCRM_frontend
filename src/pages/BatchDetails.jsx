import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCompaniesByBatch, createCompany, getBatches, updateCompany } from '../api';
import { StatusBadge } from './Dashboard';
import { Plus, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const BatchDetails = () => {
  const { id } = useParams();
  const [companies, setCompanies] = useState([]);
  const [batchName, setBatchName] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    hrName: '',
    email: '',
    phone: '',
    status: 'Contacted',
    notes: ''
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [companiesRes, batchesRes] = await Promise.all([
        getCompaniesByBatch(id),
        getBatches()
      ]);
      setCompanies(companiesRes.data);
      const batch = batchesRes.data.find(b => b._id === id);
      if (batch) setBatchName(batch.year);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createCompany({ ...formData, batchId: id });
      setShowModal(false);
      setFormData({ name: '', hrName: '', email: '', phone: '', status: 'Contacted', notes: '' });
      fetchData();
    } catch (error) {
      alert("Error adding company");
    }
  };

  const handleStatusChange = async (e, companyId) => {
    e.preventDefault();
    const newStatus = e.target.value;
    try {
      await updateCompany(companyId, { status: newStatus });
      fetchData();
    } catch (error) {
       console.error("Status update failed:", error);
    }
  };

  const statuses = ['Contacted', 'Discussion', 'Scheduled', 'Completed'];
  const groupedCompanies = statuses.reduce((acc, status) => {
    acc[status] = companies.filter(c => c.status === status);
    return acc;
  }, {});

  if (loading) return (
    <div className="h-full flex items-center justify-center p-20">
      <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-indigo-600 animate-spin"></div>
    </div>
  );

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-center text-sm font-medium text-slate-500 mb-2">
        <Link to="/batches" className="hover:text-slate-900 flex items-center transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Batches
        </Link>
      </div>
      
      <div className="flex justify-between items-center pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Class of {batchName}</h2>
          <p className="text-sm font-medium text-slate-500 mt-1">{companies.length} companies tracked</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Company
        </button>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-8 items-start flex-1 min-h-[600px]">
        {statuses.map((status, colIndex) => (
          <div 
            key={status}
            className="flex-shrink-0 w-80 bg-slate-50 border border-slate-200/60 rounded-xl p-4 min-h-[500px] flex flex-col transition-colors"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-700 text-sm">{status}</h3>
              <span className="bg-white px-2 py-0.5 rounded-full text-xs font-semibold text-slate-500 border border-slate-200 shadow-sm">
                {groupedCompanies[status].length}
              </span>
            </div>
            
            <div className="space-y-3 flex-1 flex flex-col">
              <AnimatePresence>
                {groupedCompanies[status].map((company) => (
                  <motion.div
                    key={company._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="bg-white p-4 justify-between flex-col flex rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-all group"
                  >
                    <Link to={`/companies/${company._id}`} className="block flex-1">
                        <div className="flex items-start justify-between">
                            <h4 className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">{company.name}</h4>
                        </div>
                        {company.hrName && (
                        <p className="text-xs text-slate-500 mt-1">{company.hrName}</p>
                        )}
                    </Link>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <StatusBadge status={company.status} />
                        <select 
                            value={company.status}
                            onChange={(e) => handleStatusChange(e, company._id)}
                            className="text-[10px] uppercase font-bold text-slate-400 bg-transparent border-0 rounded px-1 hover:text-slate-700 focus:ring-0 cursor-pointer text-right appearance-none"
                            style={{ WebkitAppearance: 'none' }}
                        >
                            <option value="Contacted">Move → Contacted</option>
                            <option value="Discussion">Move → Discussion</option>
                            <option value="Scheduled">Move → Scheduled</option>
                            <option value="Completed">Move → Completed</option>
                        </select>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {groupedCompanies[status].length === 0 && (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center text-xs font-medium text-slate-400 border-2 border-dashed border-slate-200 rounded-lg p-4 w-full">
                    Empty list
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="modal-backdrop">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ duration: 0.15 }}
              className="modal-content"
            >
              <div className="p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-5">Add Company Target</h3>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Company Name *</label>
                    <input required autoFocus type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="input-base" placeholder="e.g. Stripe, Notion" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">HR Contact</label>
                      <input type="text" value={formData.hrName} onChange={e => setFormData({...formData, hrName: e.target.value})} className="input-base" placeholder="Name" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
                      <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="input-base">
                        <option value="Contacted">Contacted</option>
                        <option value="Discussion">Discussion</option>
                        <option value="Scheduled">Scheduled</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                      <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="input-base" placeholder="hr@company.com" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone</label>
                      <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="input-base" placeholder="+1..." />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                    <button type="submit" className="btn-primary">Save Company</button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BatchDetails;
