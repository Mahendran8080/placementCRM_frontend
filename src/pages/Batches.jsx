import React, { useEffect, useState } from 'react';
import { getBatches, createBatch } from '../api';
import { Link } from 'react-router-dom';
import { Plus, Users, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Batches = () => {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [year, setYear] = useState('');

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      const response = await getBatches();
      setBatches(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createBatch({ year });
      setShowModal(false);
      setYear('');
      fetchBatches();
    } catch (error) {
      alert("Error creating batch");
    }
  };

  if (loading) return (
    <div className="h-full flex items-center justify-center p-20">
      <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-indigo-600 animate-spin"></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Batches</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center shadow-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create Batch
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {batches.map(batch => (
          <Link key={batch._id} to={`/batches/${batch._id}`} className="block group">
            <div className="card-soft p-5 hover:shadow-md hover:border-indigo-200 transition-all cursor-pointer">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2.5 bg-indigo-50 rounded-lg text-indigo-600 group-hover:scale-105 transition-transform">
                  <Users className="w-4 h-4" />
                </div>
                {batch.isActive ? (
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[10px] font-bold uppercase tracking-widest rounded">Active</span>
                ) : (
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-widest rounded">Archived</span>
                )}
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-1">Class of {batch.year}</h3>
              <div className="flex items-center text-xs font-semibold text-slate-400 group-hover:text-indigo-600 transition-colors mt-4">
                View pipeline
                <ArrowRight className="w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
              </div>
            </div>
          </Link>
        ))}
        {batches.length === 0 && (
          <div className="col-span-full py-16 text-center border border-dashed border-slate-300 rounded-xl bg-white/50">
            <p className="text-sm font-medium text-slate-500 mb-4">No batches created yet.</p>
            <button onClick={() => setShowModal(true)} className="btn-secondary">Create your first batch</button>
          </div>
        )}
      </div>

      {/* Modal */}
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
                <h3 className="text-lg font-bold text-slate-900 mb-5">Start New Batch</h3>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Batch Year or Name</label>
                    <input 
                      required 
                      autoFocus 
                      type="text" 
                      value={year} 
                      onChange={e => setYear(e.target.value)} 
                      className="input-base" 
                      placeholder="e.g. 2025" 
                    />
                  </div>
                  <div className="flex justify-end gap-3 pt-4">
                    <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                    <button type="submit" className="btn-primary">Create Batch</button>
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

export default Batches;
