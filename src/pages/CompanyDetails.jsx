import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getCompany, getConversationsByCompany, updateCompany, createConversation, deleteCompany } from '../api';
import { StatusBadge } from './Dashboard';
import { Mail, Phone, Calendar, ArrowLeft, Building2, MessageSquare, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CompanyDetails = () => {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showLogModal, setShowLogModal] = useState(false);
  const [logType, setLogType] = useState('Call');
  const [logMessage, setLogMessage] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [compRes, convRes] = await Promise.all([
        getCompany(id),
        getConversationsByCompany(id)
      ]);
      setCompany(compRes.data);
      setConversations(convRes.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    setIsUpdatingStatus(true);
    try {
      await updateCompany(id, { status: newStatus });
      setCompany({ ...company, status: newStatus });
    } catch (error) {
      alert("Failed to update status");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleLogConversation = async (e) => {
    e.preventDefault();
    if (!logMessage.trim()) return;
    try {
      await createConversation({ companyId: id, type: logType, message: logMessage });
      setShowLogModal(false);
      setLogMessage('');
      const convRes = await getConversationsByCompany(id);
      setConversations(convRes.data);
    } catch (error) {
      alert("Failed to log conversation");
    }
  };
  
  const getIconForType = (type) => {
    switch(type) {
      case 'Call': return <Phone className="w-4 h-4 text-indigo-500" />;
      case 'Email': return <Mail className="w-4 h-4 text-slate-500" />;
      case 'Meeting': return <Calendar className="w-4 h-4 text-emerald-500" />;
      default: return <MessageSquare className="w-4 h-4 text-slate-400" />;
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you absolutely sure you want to delete this company? All data will be lost forever.')) {
      try {
        await deleteCompany(id);
        window.history.back();
      } catch (error) {
        alert("Failed to delete");
      }
    }
  };

  if (loading) return (
    <div className="h-full flex items-center justify-center p-20">
      <div className="w-8 h-8 rounded-full border-2 border-slate-200 border-t-indigo-600 animate-spin"></div>
    </div>
  );

  if (!company) return <div className="p-10 text-slate-500">Company not found</div>;

  return (
    <div className="space-y-6 flex flex-col h-full pb-8">
      <div className="flex items-center text-sm font-medium text-slate-500">
        <Link to={`/batches/${company.batchId}`} className="hover:text-slate-900 flex items-center transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to pipeline
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start relative">
        {/* LEFT PANE: Info */}
        <div className="space-y-6 lg:sticky lg:top-24">
          <div className="card-soft p-8">
            <div className="flex items-start justify-between mb-6 border-b border-slate-100 pb-6">
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 mb-3">{company.name}</h1>
                <div className="flex items-center gap-3">
                  <StatusBadge status={company.status} />
                  <span className="text-sm font-medium text-slate-400">&bull;</span>
                  <select 
                    className="text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-200 rounded px-2 py-1 hover:bg-slate-100 focus:ring-0 cursor-pointer transition-colors"
                    value={company.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    disabled={isUpdatingStatus}
                  >
                    <option value="Contacted">Set to Contacted</option>
                    <option value="Discussion">Set to Discussion</option>
                    <option value="Scheduled">Set to Scheduled</option>
                    <option value="Completed">Set to Completed</option>
                  </select>
                </div>
              </div>
              <button 
                onClick={handleDelete} 
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors group"
                title="Delete Company"
              >
                <Trash2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
              </button>
            </div>

            <div className="space-y-5">
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-slate-400" />
                 </div>
                 <div>
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">HR Contact</h3>
                    <p className="text-sm font-medium text-slate-900">{company.hrName || 'Not designated'}</p>
                 </div>
              </div>
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-slate-400" />
                 </div>
                 <div>
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Email</h3>
                    <p className="text-sm font-medium text-slate-900">{company.email || 'N/A'}</p>
                 </div>
              </div>
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-slate-400" />
                 </div>
                 <div>
                    <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-0.5">Phone</h3>
                    <p className="text-sm font-medium text-slate-900">{company.phone || 'N/A'}</p>
                 </div>
              </div>
            </div>
          </div>

          {(company.notes || true) && (
            <div className="card-soft p-6">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Strategic Notes</h3>
              {company.notes ? (
                <div className="text-sm font-medium text-slate-700 whitespace-pre-wrap leading-relaxed bg-amber-50/50 p-4 rounded-xl border border-amber-100/50">
                  {company.notes}
                </div>
              ) : (
                <p className="text-sm text-slate-500 italic">No notes have been added.</p>
              )}
            </div>
          )}
        </div>

        {/* RIGHT PANE: Timeline */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-sm rounded-t-2xl z-10">
            <h2 className="text-lg font-bold text-slate-900">Interaction Log</h2>
            <button 
              onClick={() => setShowLogModal(true)}
              className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1.5 shadow-none"
            >
              <Plus className="w-3.5 h-3.5" /> Log Activity
            </button>
          </div>
          
          <div className="p-6">
            {conversations.length === 0 ? (
              <div className="py-16 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100">
                  <MessageSquare className="w-6 h-6 text-slate-300" />
                </div>
                <h3 className="text-sm font-bold text-slate-700">Timeline Empty</h3>
                <p className="text-xs text-slate-500 mt-2 max-w-xs">Start recording calls, emails, and meetings to build the conversation history.</p>
              </div>
            ) : (
              <div className="relative border-l border-slate-200 ml-4 space-y-8 pb-4">
                {conversations.map((conv, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    key={conv._id} 
                    className="relative pl-8 group"
                  >
                    <div className="absolute -left-3.5 top-0 w-7 h-7 rounded-full bg-white border-2 border-slate-200 flex items-center justify-center shadow-sm group-hover:border-indigo-300 transition-colors">
                      {getIconForType(conv.type)}
                    </div>
                    
                    <div className="bg-slate-50 group-hover:bg-indigo-50/30 transition-colors rounded-xl p-4 border border-slate-100">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-bold text-slate-900">{conv.type}</h4>
                        <time className="text-xs font-semibold text-slate-400 bg-white px-2 py-1 border border-slate-100 rounded-md shadow-sm">
                          {new Date(conv.date).toLocaleDateString()} &middot; {new Date(conv.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </time>
                      </div>
                      <p className="text-sm font-medium text-slate-600 whitespace-pre-wrap leading-relaxed mt-3">
                        {conv.message}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Log Activity Modal */}
      <AnimatePresence>
        {showLogModal && (
          <div className="modal-backdrop">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ duration: 0.15 }}
              className="modal-content"
            >
              <div className="p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-5">Log Interaction</h3>
                <form onSubmit={handleLogConversation} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Type</label>
                    <div className="grid grid-cols-3 gap-3">
                      {['Call', 'Email', 'Meeting'].map(type => (
                        <label 
                          key={type} 
                          className={`flex items-center justify-center gap-2 p-3 rounded-lg border cursor-pointer transition-all ${logType === type ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-bold shadow-inner' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 font-medium'}`}
                        >
                          <input 
                            type="radio" 
                            value={type} 
                            checked={logType === type} 
                            onChange={(e) => setLogType(e.target.value)}
                            className="sr-only"
                          />
                          {type === 'Call' && <Phone className={`w-4 h-4 ${logType === type ? 'text-indigo-600' : 'text-slate-400'}`} />}
                          {type === 'Email' && <Mail className={`w-4 h-4 ${logType === type ? 'text-indigo-600' : 'text-slate-400'}`} />}
                          {type === 'Meeting' && <Calendar className={`w-4 h-4 ${logType === type ? 'text-indigo-600' : 'text-slate-400'}`} />}
                          <span className="text-sm">{type}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Notes</label>
                    <textarea 
                      required 
                      rows="4"
                      value={logMessage} 
                      onChange={e => setLogMessage(e.target.value)} 
                      className="input-base resize-none"
                      placeholder={`Summary of the ${logType.toLowerCase()}...`}
                    />
                  </div>
                  <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={() => setShowLogModal(false)} className="btn-secondary">Cancel</button>
                    <button type="submit" className="btn-primary">Save to Timeline</button>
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

export default CompanyDetails;
