import React, { useState } from 'react';
import { Member } from '../types';
import { calculateDaysLeft, formatDateTime, getMemberPayments } from '../utils';
import { Search, Phone, Calendar, Dumbbell, AlertTriangle, RefreshCw, Trash2, Edit3, X, Check, Clock, History, Mars, Venus, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const formatWithCommas = (val: number | string) => {
  if (val === undefined || val === null || val === '') return '';
  const clean = String(val).replace(/,/g, '').replace(/[^0-9]/g, '');
  if (clean === '') return '';
  return Number(clean).toLocaleString('en-US');
};

interface ActiveMembersViewProps {
  members: Member[];
  simulatedToday: string;
  onUpdateMember: (id: string, updatedData: Partial<Member>) => void;
  onDeleteMember: (id: string) => void;
  onRenewMember: (id: string, additionalDays: number, renewalFee: number) => void;
  groupName?: string | null;
}

export default function ActiveMembersView({
  members,
  simulatedToday,
  onUpdateMember,
  onDeleteMember,
  onRenewMember,
  groupName,
}: ActiveMembersViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Existing states repurposed for Modal-based forms
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editMetadata, setEditMetadata] = useState<{ key: string; value: string }[]>([]);
  const [editGender, setEditGender] = useState<'male' | 'female'>('male');
  const [editDaysFee, setEditDaysFee] = useState<number>(0);
  const [editAdmissionFee, setEditAdmissionFee] = useState<number>(0);

  // Renewal states
  const [renewPlanType, setRenewPlanType] = useState<'days' | 'monthly'>('monthly');
  const [renewMonths, setRenewMonths] = useState<number | ''>(1);
  const [renewMonthlyFee, setRenewMonthlyFee] = useState<number | ''>(1000);
  const [renewDays, setRenewDays] = useState<number | ''>(30);
  const [renewDaysFee, setRenewDaysFee] = useState<number | ''>(1000);
  const [isRenewMonthEnd, setIsRenewMonthEnd] = useState(false);

  // New Details Modal state
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [isEditingInModal, setIsEditingInModal] = useState(false);
  const [isRenewingInModal, setIsRenewingInModal] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isViewingHistoryInModal, setIsViewingHistoryInModal] = useState(false);
  const [expandedPhotoUrl, setExpandedPhotoUrl] = useState<string | null>(null);

  // Compute active members remaining
  const activeMembers = members
    .map(member => {
      const daysLeft = calculateDaysLeft(member.startDate, member.tenure, simulatedToday);
      return { ...member, daysLeft };
    })
    .filter(member => member.daysLeft > 0);

  // Filter based on search term
  const filteredMembers = activeMembers.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.phone.includes(searchTerm)
  );

  // Helpers to activate modal states
  const startEditInModal = (m: Member) => {
    setEditName(m.name);
    setEditPhone(m.phone);
    setEditMetadata(m.metadata || []);
    setEditDaysFee(m.daysFee);
    setEditAdmissionFee(m.admissionFee);
    setEditGender(m.gender || 'male');
    setIsEditingInModal(true);
    setIsRenewingInModal(false);
    setIsViewingHistoryInModal(false);
  };

  const startRenewInModal = (m: Member) => {
    setRenewPlanType('monthly');
    setRenewMonths(1);
    setRenewMonthlyFee(m.daysFee || 1000);
    setRenewDays(30);
    setRenewDaysFee(m.daysFee || 1000);
    setIsRenewingInModal(true);
    setIsEditingInModal(false);
    setIsViewingHistoryInModal(false);
    setIsRenewMonthEnd(false);
  };

  const getCalculatedRenewEndDate = () => {
    if (!selectedMember) return { startDateFormatted: '-', endDateFormatted: '-', totalDays: 0, totalFee: 0 };
    
    const baseDate = new Date(selectedMember.startDate + 'T00:00:00');
    baseDate.setDate(baseDate.getDate() + selectedMember.tenure);
    const startObj = baseDate;

    const endObj = new Date(startObj);
    let totalDays = 0;
    let totalFee = 0;

    if (renewPlanType === 'days') {
      totalDays = Number(renewDays || 0);
      endObj.setDate(endObj.getDate() + totalDays);
      totalFee = Number(renewDaysFee || 0);
    } else {
      const targetMonths = Number(renewMonths || 0);
      if (targetMonths === 0) {
        endObj.setTime(startObj.getTime());
      } else if (isRenewMonthEnd) {
        endObj.setFullYear(startObj.getFullYear(), startObj.getMonth() + targetMonths, 0);
      } else {
        endObj.setMonth(endObj.getMonth() + targetMonths);
      }
      const diffTime = endObj.getTime() - startObj.getTime();
      totalDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      totalFee = Number(renewMonthlyFee || 0) * targetMonths;
    }

    const formatDate = (date: Date) => {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    };

    return {
      startDateFormatted: formatDate(startObj),
      endDateFormatted: formatDate(endObj),
      totalDays,
      totalFee
    };
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="hidden md:block">
        <h1 className="text-4xl font-extrabold text-white tracking-tight">{groupName ? `Active ${groupName} Members` : 'Active Members'}</h1>
      </div>

      {/* Search Bar */}
      <div className="relative w-full">
        <span className="absolute left-4 top-3.5 text-zinc-500">
          <Search size={18} />
        </span>
        <input
          type="text"
          placeholder="Search by name or phone number..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-zinc-950 border border-zinc-900 rounded-2xl pl-12 pr-4 py-3 text-white text-sm outline-none focus:border-blue-500 transition-all"
        />
      </div>

      {/* Member cards grid */}
      {filteredMembers.length === 0 ? (
        <div className="text-center py-12 text-zinc-500">
          <Dumbbell size={40} className="mx-auto text-zinc-800 mb-3" />
          {searchTerm ? (
            <p className="text-sm">No active members match "{searchTerm}". Try a different name or phone number.</p>
          ) : (
            <p className="text-sm">No active individual member</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {filteredMembers.map((member) => {
            const criticalDays = member.daysLeft <= 5;

            return (
              <button
                key={member.id}
                onClick={() => {
                  setSelectedMember(member);
                  setIsEditingInModal(false);
                  setIsRenewingInModal(false);
                  setIsConfirmingDelete(false);
                  setIsViewingHistoryInModal(false);
                }}
                className="w-full text-left bg-zinc-950 border border-zinc-900/60 rounded-2xl p-4 flex items-center justify-between hover:bg-zinc-900/40 hover:border-zinc-800 transition-all cursor-pointer group active:scale-98"
              >
                <div className="flex items-center gap-3 min-w-0 pr-4">
                  {member.photoUrl ? (
                    <img 
                      src={member.photoUrl} 
                      alt="" 
                      className="w-10 h-10 rounded-full object-cover shrink-0 border border-zinc-800 cursor-pointer"
                      onClick={(e) => { e.stopPropagation(); setExpandedPhotoUrl(member.photoUrl || null); }}
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                      <span className="text-zinc-500 font-bold text-sm uppercase">{member.name.charAt(0)}</span>
                    </div>
                  )}
                  <div className="flex flex-col min-w-0">
                    <span className="text-base font-bold text-white group-hover:text-blue-400 transition-colors truncate flex items-center gap-1.5">
                      <span className="truncate">{member.name}</span>
                      {member.gender === 'male' && (
                        <span className="text-blue-400 shrink-0" title="Male">
                          <Mars size={12} strokeWidth={3} />
                        </span>
                      )}
                      {member.gender === 'female' && (
                        <span className="text-pink-400 shrink-0" title="Female">
                          <Venus size={12} strokeWidth={3} />
                        </span>
                      )}
                    </span>
                    <span className="text-zinc-500 font-mono text-xs mt-1 flex items-center gap-1.5">
                      <Phone size={12} className="text-zinc-500 shrink-0" /> 
                      <span>{member.phone}</span>
                    </span>
                  </div>
                </div>
                <div className="shrink-0">
                  <span className={`text-xs font-bold inline-flex items-center gap-1.5 ${criticalDays ? 'text-amber-500' : 'text-blue-500'}`}>
                    {criticalDays && <AlertTriangle size={11} className="animate-pulse shrink-0" />}
                    <span>{member.daysLeft} {member.daysLeft === 1 ? 'day' : 'days'}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Detailed View Modal */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div 
            key="active-member-modal-wrapper" 
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            {/* Backdrop */}
            <motion.div 
              key="active-member-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md cursor-pointer"
              onClick={() => setSelectedMember(null)}
            />
            {/* Modal Container */}
            <motion.div 
              layout
              key="active-member-container"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{
                layout: { type: "tween", duration: 0.25, ease: "easeInOut" },
                default: { type: "tween", duration: 0.25, ease: "easeOut" }
              }}
              className="relative bg-zinc-950 border border-zinc-900 rounded-[28px] w-full max-w-md p-6 overflow-hidden shadow-2xl"
            >
            {/* Modal Header */}
            <div className="flex justify-between items-start mb-5 pb-4 border-b border-zinc-900">
              <div className="flex-1 min-w-0">
                <AnimatePresence mode="wait">
                  {isViewingHistoryInModal ? (
                    <motion.div
                      key="history-header"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="flex items-center gap-4"
                    >
                      {selectedMember.photoUrl && (
                        <img 
                          src={selectedMember.photoUrl} 
                          alt="" 
                          className="w-12 h-12 rounded-full object-cover shrink-0 border border-zinc-800 opacity-50 grayscale shadow-md cursor-pointer" 
                          onClick={(e) => { e.stopPropagation(); setExpandedPhotoUrl(selectedMember.photoUrl || null); }}
                        />
                      )}
                      <div>
                        <h3 className="text-xl font-extrabold text-white flex items-center gap-2">
                          <History size={18} className="text-blue-400 shrink-0 animate-pulse" />
                          <span className="truncate">{selectedMember.name}'s History</span>
                        </h3>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="details-header"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="flex items-center gap-4"
                    >
                      {selectedMember.photoUrl && (
                        <img 
                          src={selectedMember.photoUrl} 
                          alt="" 
                          className="w-12 h-12 rounded-full object-cover shrink-0 border border-zinc-800 shadow-md cursor-pointer" 
                          onClick={(e) => { e.stopPropagation(); setExpandedPhotoUrl(selectedMember.photoUrl || null); }}
                        />
                      )}
                      <div className="min-w-0">
                        <h3 className="text-2xl font-black text-white truncate flex items-center gap-2">
                          <span className="truncate">{selectedMember.name}</span>
                          {selectedMember.gender === 'male' && (
                            <span className="text-blue-400 shrink-0 animate-scale-up" title="Male">
                              <Mars size={14} strokeWidth={3} />
                            </span>
                          )}
                          {selectedMember.gender === 'female' && (
                            <span className="text-pink-400 shrink-0 animate-scale-up" title="Female">
                              <Venus size={14} strokeWidth={3} />
                            </span>
                          )}
                        </h3>
                        <p className="text-zinc-400 font-mono text-sm mt-1 flex items-center gap-1.5">
                          <Phone size={13} className="text-zinc-500 shrink-0" />
                          <span>{selectedMember.phone}</span>
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-4">
                <AnimatePresence mode="popLayout">
                  {!isEditingInModal && !isViewingHistoryInModal && !isConfirmingDelete && (
                    <motion.button 
                      key="edit-btn"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.15 }}
                      onClick={() => startEditInModal(selectedMember)}
                      className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition cursor-pointer"
                      title="Edit Member Details"
                    >
                      <Edit3 size={13} />
                    </motion.button>
                  )}
                </AnimatePresence>
                <button 
                  onClick={() => setSelectedMember(null)}
                  className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {isViewingHistoryInModal ? (
                /* Payment History View inside Modal */
                <motion.div
                  key="history-view"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4 w-full"
                >
                {/* Summary Box */}
                {(() => {
                  const payments = getMemberPayments(selectedMember);
                  const paymentsTotal = payments.reduce((sum, p) => sum + p.amount, 0);
                  const admissionFee = selectedMember.admissionFee || 0;
                  const totalPaid = paymentsTotal + admissionFee;
                  const oldestPayment = payments[payments.length - 1];
                  const regDate = oldestPayment ? formatDateTime(oldestPayment.date).split(',')[0] : '—';
                  
                  return (
                    <div className="bg-zinc-900/40 border border-zinc-900 rounded-2xl p-4 text-xs font-mono space-y-2">
                      <div className="flex justify-between items-center text-zinc-500">
                        <span className="uppercase tracking-wider font-bold">JOINED DATE</span>
                        <span className="text-white font-black">{regDate}</span>
                      </div>
                      {admissionFee > 0 && (
                        <div className="flex justify-between items-center text-zinc-500">
                          <span className="uppercase tracking-wider font-bold">ADMISSION FEE</span>
                          <span className="text-zinc-300 font-bold">₹{admissionFee.toLocaleString('en-IN')}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center text-zinc-500">
                        <span className="uppercase tracking-wider font-bold">TOTAL AMOUNT</span>
                        <span className="text-emerald-400 font-black text-sm">₹{totalPaid.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between items-center text-zinc-500 border-t border-zinc-900/60 pt-2">
                        <span className="uppercase tracking-wider font-bold">TOTAL COUNT</span>
                        <span className="text-blue-400 font-black">{payments.length} RECEIPTS</span>
                      </div>
                    </div>
                  );
                })()}

                {/* Vertical Timeline of Payments */}
                <div className="max-h-[220px] overflow-y-auto pr-1 space-y-4 pt-2 relative">
                  {/* Background line running down */}
                  <div className="absolute left-[11px] top-4 bottom-4 w-0.5 bg-zinc-900" />

                  {getMemberPayments(selectedMember).map((payment) => {
                    const isReg = payment.type === 'REGISTRATION';
                    const formattedDate = formatDateTime(payment.date);
                    
                    return (
                      <div key={payment.id} className="relative pl-8 flex gap-3">
                        {/* Circle dot on the timeline */}
                        <div className={`absolute left-1 top-2.5 w-4 h-4 rounded-full border-2 bg-zinc-950 flex items-center justify-center ${isReg ? 'border-amber-500 text-amber-500' : 'border-blue-500 text-blue-500'}`}>
                          <div className={`w-1.5 h-1.5 rounded-full ${isReg ? 'bg-amber-500' : 'bg-blue-500'}`} />
                        </div>

                        {/* Payment Receipt card */}
                        <div className="flex-1 bg-zinc-900/30 border border-zinc-900 rounded-xl p-3 space-y-2 text-[11px] font-mono">
                          <div className="flex justify-between items-center border-b border-zinc-900/40 pb-1.5">
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-black ${isReg ? 'bg-amber-955 text-amber-400 border border-amber-900/30' : 'bg-blue-955 text-blue-400 border border-blue-900/30'}`}>
                              {isReg ? 'ENTRY DATE' : 'RENEWAL DATE'}
                            </span>
                            <span className="text-zinc-500 text-[10px]">{formattedDate}</span>
                          </div>
                          
                          <div className="grid grid-cols-3 gap-2 text-zinc-400">
                            <div>
                              <span className="block text-[8px] text-zinc-600 font-bold uppercase tracking-wider">PLAN TYPE</span>
                              <span className="font-bold text-zinc-200 truncate block text-[10px]">{payment.planType}</span>
                            </div>
                            <div>
                              <span className="block text-[8px] text-zinc-600 font-bold uppercase tracking-wider">FEE PAID</span>
                              <span className="font-extrabold text-emerald-400 block text-[10px]">₹{payment.amount.toLocaleString('en-IN')}</span>
                            </div>
                            <div>
                              <span className="block text-[8px] text-zinc-600 font-bold uppercase tracking-wider">DURATION</span>
                              <span className="font-bold text-zinc-200 block text-[10px]">{payment.duration} Days</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Close History button */}
                <div className="pt-3 border-t border-zinc-900 mt-4">
                  <button
                    onClick={() => setIsViewingHistoryInModal(false)}
                    className="w-full bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition active:scale-98 cursor-pointer"
                  >
                    Close History
                  </button>
                </div>
              </motion.div>
            ) : isEditingInModal ? (
              /* Inline Edit Mode inside Modal */
              <motion.div
                key="edit-view"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="space-y-4 w-full"
              >
                <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider mb-2">Edit Member Details</h4>
                <div className="space-y-3.5">
                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 uppercase block mb-1">Member Name</label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800/80 focus:border-blue-500 rounded-xl px-3 py-2 text-white text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-zinc-500 uppercase block mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800/80 focus:border-blue-500 rounded-xl px-3 py-2 text-white text-sm outline-none"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[10px] font-bold text-zinc-500 uppercase block">Additional Information</label>
                      {editMetadata.length < 3 && (
                        <button
                          type="button"
                          onClick={() => setEditMetadata([...editMetadata, { key: "", value: "" }])}
                          className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 p-1 rounded transition"
                          title="Add Info"
                        >
                          <Plus size={12} strokeWidth={3} />
                        </button>
                      )}
                    </div>
                    <div className="space-y-2">
                      {editMetadata.map((item, index) => (
                        <div key={index} className="flex gap-2 items-center">
                          <input
                            type="text"
                            placeholder="Key"
                            value={item.key}
                            maxLength={8}
                            onChange={(e) => {
                              const newMetadata = [...editMetadata];
                              newMetadata[index].key = e.target.value;
                              setEditMetadata(newMetadata);
                            }}
                            className="w-1/3 bg-zinc-900 border border-zinc-800/80 focus:border-blue-500 rounded-lg px-2 py-1.5 text-white text-xs outline-none transition"
                          />
                          <input
                            type="text"
                            placeholder="Value"
                            value={item.value}
                            maxLength={18}
                            onChange={(e) => {
                              const newMetadata = [...editMetadata];
                              newMetadata[index].value = e.target.value;
                              setEditMetadata(newMetadata);
                            }}
                            className="flex-1 bg-zinc-900 border border-zinc-800/80 focus:border-blue-500 rounded-lg px-2 py-1.5 text-white text-xs outline-none transition"
                          />
                          <button
                            type="button"
                            onClick={() => setEditMetadata(editMetadata.filter((_, i) => i !== index))}
                            className="text-zinc-500 hover:text-red-400 p-1"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t border-zinc-900 mt-4">
                  <button
                    onClick={() => {
                      if (!editName.trim() || !editPhone.trim()) return;

                      const validMetadata = editMetadata.filter(m => m.key.trim() && m.value.trim());
                      onUpdateMember(selectedMember.id, {
                        name: editName.trim(),
                        phone: editPhone.trim(),
                        metadata: validMetadata.length > 0 ? validMetadata : undefined,
                      });
                      // Dynamically refresh selected info inside modal
                      setSelectedMember({
                        ...selectedMember,
                        name: editName.trim(),
                        phone: editPhone.trim(),
                        metadata: validMetadata.length > 0 ? validMetadata : undefined,
                      });
                      setIsEditingInModal(false);
                    }}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition active:scale-98"
                  >
                    <Check size={14} /> Save Changes
                  </button>
                  <button
                    onClick={() => setIsEditingInModal(false)}
                    className="bg-zinc-900 border border-zinc-800/80 hover:bg-zinc-800 text-zinc-400 py-2.5 px-4 rounded-xl text-xs cursor-pointer transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            ) : isRenewingInModal ? (
              /* Inline Renewal Mode inside Modal */
              <motion.div
                key="renew-view"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="space-y-4 w-full"
              >
                {/* Switcher tabs */}
                <div className="grid grid-cols-2 gap-2 bg-zinc-900 border border-zinc-800/80 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setRenewPlanType('monthly')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition text-center cursor-pointer ${
                      renewPlanType === 'monthly'
                        ? 'bg-indigo-600 text-white'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    MONTHLY PLAN
                  </button>
                  <button
                    type="button"
                    onClick={() => setRenewPlanType('days')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition text-center cursor-pointer ${
                      renewPlanType === 'days'
                        ? 'bg-indigo-600 text-white'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    DAYS PLAN
                  </button>
                </div>

                {/* Inputs */}
                {renewPlanType === 'monthly' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 uppercase block mb-1">Monthly Fee (₹)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9,]*"
                        value={formatWithCommas(renewMonthlyFee)}
                        onChange={(e) => {
                          const filtered = e.target.value.replace(/[^0-9]/g, '');
                          if (filtered.length <= 7) {
                            setRenewMonthlyFee(filtered === '' ? '' : Number(filtered));
                          }
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800/80 focus:border-indigo-500 rounded-xl px-3 py-2 text-white text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 uppercase block mb-1">
                        {isRenewMonthEnd ? "Months Plan (Monthly to Monthly)" : "Months Plan"}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9,]*"
                          value={renewMonths}
                          onChange={(e) => {
                            const filtered = e.target.value.replace(/[^0-9]/g, '');
                            if (filtered.length <= 3) {
                              const numVal = filtered === '' ? '' : Number(filtered);
                              if (numVal === '' || numVal >= 1) {
                                setRenewMonths(numVal);
                              }
                            }
                          }}
                          maxLength={3}
                          className="w-full bg-zinc-900 border border-zinc-800/80 focus:border-indigo-500 rounded-xl px-3 py-2 text-white text-sm outline-none pr-8"
                        />
                        <button
                          type="button"
                          onClick={() => setIsRenewMonthEnd(!isRenewMonthEnd)}
                          className={`absolute right-1.5 top-1 px-2 py-1 rounded-md transition-colors ${isRenewMonthEnd ? 'bg-indigo-600/20 text-indigo-400' : 'bg-transparent text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300'}`}
                          title="Month End to Month End"
                        >
                          <motion.div
                            animate={{ rotate: isRenewMonthEnd ? 360 : 0, scale: isRenewMonthEnd ? [1, 1.2, 0.9, 1.1, 1] : [1, 1.2, 0.9, 1.1, 1] }}
                            transition={{ duration: 0.5, ease: "easeInOut" }}
                          >
                            <RefreshCw size={17} />
                          </motion.div>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 uppercase block mb-1">Days Fee (₹)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9,]*"
                        value={formatWithCommas(renewDaysFee)}
                        onChange={(e) => {
                          const filtered = e.target.value.replace(/[^0-9]/g, '');
                          if (filtered.length <= 7) {
                            setRenewDaysFee(filtered === '' ? '' : Number(filtered));
                          }
                        }}
                        className="w-full bg-zinc-900 border border-zinc-800/80 focus:border-indigo-500 rounded-xl px-3 py-2 text-white text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-zinc-500 uppercase block mb-1">Days Plan</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9,]*"
                        value={renewDays}
                        onChange={(e) => {
                          const filtered = e.target.value.replace(/[^0-9]/g, '');
                          if (filtered.length <= 5) {
                            const numVal = filtered === '' ? '' : Number(filtered);
                            if (numVal === '' || numVal >= 1) {
                              setRenewDays(numVal);
                            }
                          }
                        }}
                        maxLength={5}
                        className="w-full bg-zinc-900 border border-zinc-800/80 focus:border-indigo-500 rounded-xl px-3 py-2 text-white text-sm outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Calculated summary table */}
                {(() => {
                  const { startDateFormatted, endDateFormatted, totalDays, totalFee } = getCalculatedRenewEndDate();
                  return (
                    <div className="bg-zinc-900/60 border border-zinc-900 p-4 rounded-xl space-y-2.5 text-zinc-300">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-500 font-medium">Renewal Date:</span>
                        <span className="font-mono text-zinc-200 font-bold">{startDateFormatted}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-500 font-medium">New Valid Till:</span>
                        <span className="font-mono text-indigo-400 font-bold">{endDateFormatted}</span>
                      </div>
                      {renewPlanType === 'monthly' && (
                        <div className="flex justify-between items-center text-xs border-t border-zinc-900/60 pt-2">
                          <span className="text-zinc-500 font-medium">Days:</span>
                          <span className="font-mono text-zinc-200 font-bold">{totalDays} Days</span>
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="flex gap-2 pt-4 border-t border-zinc-900 mt-4">
                  {(() => {
                    const { totalDays, totalFee } = getCalculatedRenewEndDate();
                    const isValid = totalDays > 0 && totalFee >= 0;
                    return (
                      <button
                        disabled={!isValid}
                        onClick={() => {
                          if (isValid) {
                            onRenewMember(selectedMember.id, totalDays, totalFee);
                            setSelectedMember(null); // Close modal on full renewal
                          }
                        }}
                        className={`flex-1 text-white font-extrabold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition active:scale-98 shadow-md ${
                          isValid 
                            ? 'bg-indigo-600 hover:bg-indigo-700 cursor-pointer' 
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                        }`}
                      >
                        Confirm Renewal & Collect ₹{totalFee}
                      </button>
                    );
                  })()}
                  <button
                    onClick={() => setIsRenewingInModal(false)}
                    className="bg-zinc-900 border border-zinc-800/80 hover:bg-zinc-800 text-zinc-400 py-2.5 px-4 rounded-xl text-xs cursor-pointer transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            ) : (
              /* Standard Details Preview Mode */
              <motion.div
                key="details-view"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="space-y-5 w-full"
              >
                {/* Information matrix */}
                <div className="grid grid-cols-2 gap-y-3.5 gap-x-6 border-t border-b border-zinc-900 py-4 text-xs">
                  <div>
                    <span className="text-zinc-500 font-bold block uppercase tracking-wider mb-0.5">Days Fee</span>
                    <span className="text-white font-extrabold text-sm font-mono">₹{selectedMember.daysFee.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 font-bold block uppercase tracking-wider mb-0.5">Admission Fee</span>
                    <span className="text-white font-extrabold text-sm font-mono">
                      {selectedMember.admissionFee > 0 ? `₹${selectedMember.admissionFee.toLocaleString()}` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500 font-bold block uppercase tracking-wider mb-0.5">Joined</span>
                    <span className="text-blue-400 font-semibold flex items-center gap-1 mt-0.5 font-mono">
                      <Calendar size={12} className="text-blue-500 shrink-0" />
                      <span>{selectedMember.startDate}</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500 font-bold block uppercase tracking-wider mb-0.5">Expired On</span>
                    {(() => {
                      try {
                        const expDate = new Date(selectedMember.startDate + 'T00:00:00');
                        expDate.setDate(expDate.getDate() + selectedMember.tenure);
                        const formattedExpDate = expDate.toISOString().split('T')[0];
                        return (
                          <span className="text-red-400 font-semibold flex items-center gap-1 mt-0.5 font-mono">
                            <Calendar size={12} className="text-red-500 shrink-0" />
                            <span>{formattedExpDate}</span>
                          </span>
                        );
                      } catch (e) {
                        return <span className="text-zinc-400">—</span>;
                      }
                    })()}
                  </div>
                  <div className="col-span-2 border-t border-zinc-900/60 pt-3.5">
                    <span className="text-zinc-500 font-bold block uppercase tracking-wider mb-0.5">Subscription Plan</span>
                    <div className="flex items-center justify-between mt-0.5">
                      <span className="text-indigo-400 font-extrabold text-sm">
                        {selectedMember.tenure % 30 === 0 
                          ? `${selectedMember.tenure / 30} Month${selectedMember.tenure / 30 > 1 ? 's' : ''} Plan` 
                          : `${selectedMember.tenure} Days Plan`}
                      </span>
                      <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 ${selectedMember.daysLeft <= 5 ? 'bg-amber-955 text-amber-400 border border-amber-900/50' : 'bg-blue-955 text-blue-400 border border-blue-900/50'}`}>
                        <Clock size={11} className="shrink-0" />
                        <span>{selectedMember.daysLeft} days</span>
                      </span>
                    </div>
                  </div>


                  
                  {selectedMember.metadata && selectedMember.metadata.length > 0 && (
                    <div className="col-span-2 border-t border-zinc-900/60 pt-3.5 space-y-2">
                      <span className="text-zinc-500 font-bold block uppercase tracking-wider">Additional Information</span>
                      <div className="space-y-1.5">
                        {selectedMember.metadata.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-zinc-900/30 border border-zinc-800/50 px-3 py-2 rounded-xl text-xs">
                            <span className="text-zinc-400">{item.key}</span>
                            <span className="text-zinc-200 font-semibold">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {isConfirmingDelete ? (
                  <div className="bg-red-950/20 border border-red-900/30 rounded-2xl p-4 space-y-4 animate-scale-up">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="text-red-500 shrink-0 mt-0.5 animate-pulse" size={16} />
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Permanently Delete Member?</h4>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          onDeleteMember(selectedMember.id);
                          setSelectedMember(null);
                          setIsConfirmingDelete(false);
                        }}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white font-extrabold py-2 rounded-xl text-[11px] cursor-pointer transition text-center shadow-lg shadow-red-900/20"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => setIsConfirmingDelete(false)}
                        className="flex-1 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 font-bold py-2 rounded-xl text-[11px] cursor-pointer transition text-center"
                      >
                        Keep
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Secondary action tools */
                  <div className="flex gap-2 pt-3 border-t border-zinc-900 justify-end items-center">
                    <button
                      onClick={() => setIsViewingHistoryInModal(true)}
                      className="flex-1 h-10 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 font-bold px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                    >
                      <History size={13} className="shrink-0" /> Payment History
                    </button>

                    <button
                      onClick={() => setIsConfirmingDelete(true)}
                      className="w-10 h-10 bg-zinc-900 hover:bg-red-950/80 hover:text-red-400 hover:border-red-900/50 text-zinc-500 flex items-center justify-center rounded-xl transition cursor-pointer shrink-0"
                      title="Delete Member Profile"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {expandedPhotoUrl && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setExpandedPhotoUrl(null)}
            className="fixed inset-0 z-[150] bg-black/90 flex flex-col items-center justify-center p-4 cursor-zoom-out"
          >
            <div className="relative max-w-full max-h-full flex flex-col items-center gap-4">
              <motion.img 
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.9 }}
                src={expandedPhotoUrl} 
                alt="Expanded Member" 
                className="max-w-[90vw] max-h-[85vh] object-contain rounded-2xl" 
                onClick={(e) => e.stopPropagation()}
              />
              <button 
                onClick={(e) => { e.stopPropagation(); setExpandedPhotoUrl(null); }}
                className="px-8 py-3 bg-zinc-900 text-zinc-300 rounded-xl font-bold hover:bg-zinc-800 hover:text-white transition cursor-pointer border border-zinc-800 tracking-wide"
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
