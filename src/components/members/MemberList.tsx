import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Download,
  Plus,
  Trash2,
  Edit2,
  Eye,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Calendar,
  CheckSquare,
  Square
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { Member } from '../../types';
import { MemberModal } from './MemberModal';
import { MemberDetailModal } from './MemberDetailModal';
import { formatINR, formatDateIndian, maskPhoneNumber, maskEmail } from '../../utils/formatters';
import { EyeOff } from 'lucide-react';

export const MemberList: React.FC = () => {
  const {
    members,
    activeSubModule,
    deleteMember,
    bulkDeleteMembers,
    bulkUpdateMemberStatus,
    isAddMemberModalOpen,
    setIsAddMemberModalOpen,
    privacyMode,
    unmaskedItemIds,
    toggleUnmaskItem,
    requestPinVerification,
    logAuditEvent,
    addToast
  } = useGym();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(
    activeSubModule === 'expiring' ? 'Expiring Soon' : activeSubModule === 'dues' ? 'Pending Dues' : 'All'
  );
  const [activityFilter, setActivityFilter] = useState<string>('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [sortField, setSortField] = useState<keyof Member>('joinDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [viewingMember, setViewingMember] = useState<Member | null>(null);

  React.useEffect(() => {
    if (activeSubModule === 'expiring') setStatusFilter('Expiring Soon');
    else if (activeSubModule === 'dues') setStatusFilter('Pending Dues');
    else setStatusFilter('All');
  }, [activeSubModule]);

  const handleSort = (field: keyof Member) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const filteredMembers = useMemo(() => {
    return members
      .filter((m) => {
        const q = searchTerm.toLowerCase();
        const matchesKeyword =
          m.name.toLowerCase().includes(q) ||
          m.phone.includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.memberId.toLowerCase().includes(q) ||
          m.biometricId.toLowerCase().includes(q);

        if (!matchesKeyword) return false;
        if (statusFilter !== 'All' && m.status !== statusFilter) return false;
        if (activityFilter !== 'All' && m.activityGroup !== activityFilter) return false;
        if (fromDate && m.joinDate < fromDate) return false;
        if (toDate && m.joinDate > toDate) return false;

        return true;
      })
      .sort((a, b) => {
        const valA = a[sortField] ?? '';
        const valB = b[sortField] ?? '';

        if (typeof valA === 'number' && typeof valB === 'number') {
          return sortOrder === 'asc' ? valA - valB : valB - valA;
        }

        return sortOrder === 'asc'
          ? String(valA).localeCompare(String(valB))
          : String(valB).localeCompare(String(valA));
      });
  }, [members, searchTerm, statusFilter, activityFilter, fromDate, toDate, sortField, sortOrder]);

  const totalEntries = filteredMembers.length;
  const totalPages = Math.ceil(totalEntries / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedMembers = filteredMembers.slice(startIndex, startIndex + pageSize);

  const handleSelectAll = () => {
    if (selectedIds.length === paginatedMembers.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedMembers.map((m) => m.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExportCSV = () => {
    requestPinVerification(
      'Export Member Directory to CSV',
      `Authorization required to download personal contact data of ${filteredMembers.length} members.`,
      () => {
        const headers = [
          'Member ID',
          'Biometric ID',
          'Name',
          'Mobile Phone',
          'Email',
          'Activity',
          'Gender',
          'Join Date',
          'Plan Name',
          'Expiry Date',
          'Status',
          'Dues (INR)',
          'Locker'
        ];

        const rows = filteredMembers.map((m) => [
          `"${m.memberId}"`,
          `"${m.biometricId}"`,
          `"${m.name}"`,
          `"${m.phone}"`,
          `"${m.email}"`,
          `"${m.activityGroup}"`,
          `"${m.gender}"`,
          `"${m.joinDate}"`,
          `"${m.planName}"`,
          `"${m.expiryDate}"`,
          `"${m.status}"`,
          m.duesAmount,
          `"${m.lockerNumber || 'N/A'}"`
        ]);

        const csvContent =
          'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `ApexGym_Members_INR_${new Date().toISOString().substring(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        logAuditEvent('DATA_EXPORTED', `Exported full member directory (${filteredMembers.length} records) to CSV`, 'warning');
        addToast('success', 'Export Complete', `Exported ${filteredMembers.length} member profiles.`);
      }
    );
  };

  const handleBulkDelete = () => {
    requestPinVerification(
      `Batch Delete (${selectedIds.length} Members)`,
      `Permanently removes ${selectedIds.length} selected member records from the system.`,
      () => {
        bulkDeleteMembers(selectedIds);
        setSelectedIds([]);
      }
    );
  };

  const handleDeleteSingle = (id: string, name: string) => {
    requestPinVerification(
      `Delete Member (${name})`,
      `Permanently removes ${name} from the active gym membership registry.`,
      () => {
        deleteMember(id);
      }
    );
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Top Section Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">Member Management Directory</h1>
            <p className="text-xs text-slate-400">
              Biometric RFID profiles, memberships, dues balances & batch actions
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 hover:border-slate-600 text-xs font-semibold flex items-center gap-2 transition-all shadow-sm"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setIsAddMemberModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Register Member (+)</span>
          </button>
        </div>
      </div>

      {/* Filter and Control Toolbar */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Name, Mobile, Biometric (BIO-88xx) or Member ID..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Expiring Soon">Expiring Soon (5 days)</option>
              <option value="Expired">Expired</option>
              <option value="Pending Dues">Pending Dues</option>
            </select>
          </div>

          <div>
            <select
              value={activityFilter}
              onChange={(e) => {
                setActivityFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Activities</option>
              <option value="Gym">Gym / Heavy Iron</option>
              <option value="Yoga">Yoga / Pilates</option>
              <option value="Swimming">Swimming Pool</option>
              <option value="Zumba">Zumba / Dance</option>
              <option value="CrossFit">CrossFit / HIIT</option>
            </select>
          </div>

          <div className="flex gap-2 items-center">
            <input
              type="date"
              title="Joined From"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setCurrentPage(1);
              }}
              className="w-1/2 px-2 py-1.5 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-slate-300 focus:outline-none"
            />
            <span className="text-slate-500 text-xs">to</span>
            <input
              type="date"
              title="Joined To"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setCurrentPage(1);
              }}
              className="w-1/2 px-2 py-1.5 bg-slate-950 border border-slate-700/80 rounded-xl text-xs text-slate-300 focus:outline-none"
            />
          </div>
        </div>

        {/* Bulk Action Bar */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-xs animate-in fade-in">
            <div className="flex items-center gap-2 text-emerald-300 font-semibold">
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <span>{selectedIds.length} members selected</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  bulkUpdateMemberStatus(selectedIds, 'Active');
                  setSelectedIds([]);
                }}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded-lg border border-slate-600 font-medium"
              >
                Mark Active
              </button>
              <button
                onClick={() => {
                  bulkUpdateMemberStatus(selectedIds, 'Expiring Soon');
                  setSelectedIds([]);
                }}
                className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg border border-amber-500/40 font-medium"
              >
                Mark Expiring
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 rounded-lg border border-rose-500/40 font-medium flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Selected</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Data Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/90 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <th className="p-3 w-10 text-center">
                  <button
                    onClick={handleSelectAll}
                    className="text-slate-400 hover:text-white"
                  >
                    {paginatedMembers.length > 0 &&
                    selectedIds.length === paginatedMembers.length ? (
                      <CheckSquare className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>

                <th
                  className="p-3 cursor-pointer hover:text-white select-none"
                  onClick={() => handleSort('memberId')}
                >
                  <div className="flex items-center gap-1">
                    <span>Member & Bio ID</span>
                    {sortField === 'memberId' && (
                      sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-emerald-400" />
                    )}
                  </div>
                </th>

                <th
                  className="p-3 cursor-pointer hover:text-white select-none"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center gap-1">
                    <span>Member Name & Mobile</span>
                    {sortField === 'name' && (
                      sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-emerald-400" />
                    )}
                  </div>
                </th>

                <th
                  className="p-3 cursor-pointer hover:text-white select-none"
                  onClick={() => handleSort('activityGroup')}
                >
                  <div className="flex items-center gap-1">
                    <span>Activity Group</span>
                    {sortField === 'activityGroup' && (
                      sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-emerald-400" />
                    )}
                  </div>
                </th>

                <th className="p-3">Plan & Expiry</th>

                <th
                  className="p-3 cursor-pointer hover:text-white select-none"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center gap-1">
                    <span>Status</span>
                    {sortField === 'status' && (
                      sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-emerald-400" />
                    )}
                  </div>
                </th>

                <th
                  className="p-3 cursor-pointer hover:text-white select-none text-right"
                  onClick={() => handleSort('duesAmount')}
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Pending Dues</span>
                    {sortField === 'duesAmount' && (
                      sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-emerald-400" />
                    )}
                  </div>
                </th>

                <th className="p-3 text-center">Locker</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60 font-medium">
              {paginatedMembers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center text-slate-500">
                    No members match the selected criteria.
                  </td>
                </tr>
              ) : (
                paginatedMembers.map((m) => {
                  const isSelected = selectedIds.includes(m.id);
                  const isUnmasked = !privacyMode || !!unmaskedItemIds[m.id];
                  const displayPhone = maskPhoneNumber(m.phone, !isUnmasked);

                  let statusBadge = (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Active
                    </span>
                  );
                  if (m.status === 'Expiring Soon') {
                    statusBadge = (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Expiring Soon
                      </span>
                    );
                  } else if (m.status === 'Expired') {
                    statusBadge = (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        Expired
                      </span>
                    );
                  } else if (m.status === 'Pending Dues') {
                    statusBadge = (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        Pending Dues
                      </span>
                    );
                  }

                  return (
                    <tr
                      key={m.id}
                      className={`hover:bg-slate-800/50 transition-colors ${
                        isSelected ? 'bg-slate-800/70' : ''
                      }`}
                    >
                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleToggleSelect(m.id)}
                          className="text-slate-400 hover:text-white"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      <td className="p-3">
                        <div className="font-mono font-bold text-white text-xs">{m.memberId}</div>
                        <div className="font-mono text-[10px] text-slate-400 flex items-center gap-1">
                          <span className="text-emerald-400 font-semibold">BIO:</span> {m.biometricId}
                        </div>
                      </td>

                      <td className="p-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={m.photo}
                            alt={m.name}
                            className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0"
                          />
                          <div>
                            <div
                              className="font-bold text-slate-100 hover:text-emerald-400 cursor-pointer"
                              onClick={() => setViewingMember(m)}
                            >
                              {m.name}
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
                              <span>{displayPhone}</span>
                              {privacyMode && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleUnmaskItem(m.id);
                                  }}
                                  className="text-slate-500 hover:text-emerald-400 p-0.5 rounded transition-colors"
                                  title={isUnmasked ? 'Mask Contact Info' : 'Click to Reveal (Audited)'}
                                >
                                  {isUnmasked ? (
                                    <EyeOff className="w-3 h-3 text-emerald-400" />
                                  ) : (
                                    <Eye className="w-3 h-3 text-slate-500" />
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3">
                        <span className="px-2 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700/80 font-semibold text-[11px]">
                          {m.activityGroup}
                        </span>
                        <div className="text-[10px] text-slate-500 mt-1 capitalize">{m.gender}</div>
                      </td>

                      <td className="p-3">
                        <div className="text-slate-200 font-medium truncate max-w-[180px]">{m.planName}</div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-500" />
                          <span>Exp: {formatDateIndian(m.expiryDate)}</span>
                        </div>
                      </td>

                      <td className="p-3">{statusBadge}</td>

                      <td className="p-3 text-right">
                        {m.duesAmount > 0 ? (
                          <span className="text-rose-400 font-bold font-mono">
                            {formatINR(m.duesAmount)}
                          </span>
                        ) : (
                          <span className="text-emerald-400 font-mono font-semibold">Settled (₹0)</span>
                        )}
                      </td>

                      <td className="p-3 text-center">
                        {m.lockerNumber ? (
                          <span className="font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700 text-[10px]">
                            {m.lockerNumber}
                          </span>
                        ) : (
                          <span className="text-slate-600 text-[10px]">None</span>
                        )}
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingMember(m)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                            title="Member 360 View"
                          >
                            <Eye className="w-4 h-4 text-cyan-400" />
                          </button>

                          <button
                            onClick={() => setEditingMember(m)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                            title="Edit Member"
                          >
                            <Edit2 className="w-4 h-4 text-amber-400" />
                          </button>

                          <button
                            onClick={() => handleDeleteSingle(m.id, m.name)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                            title="Delete Member"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Server-Style Pagination Bar */}
        <div className="p-4 bg-slate-950/80 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span>Show</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2 py-1 focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span>entries per page</span>
            <span className="text-slate-600">|</span>
            <span>
              Showing {totalEntries === 0 ? 0 : startIndex + 1} to{' '}
              {Math.min(startIndex + pageSize, totalEntries)} of {totalEntries} entries
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-800"
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-7 h-7 rounded-lg text-xs font-semibold ${
                  currentPage === page
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 hover:bg-slate-800"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {(isAddMemberModalOpen || editingMember) && (
        <MemberModal
          member={editingMember}
          onClose={() => {
            setIsAddMemberModalOpen(false);
            setEditingMember(null);
          }}
        />
      )}

      {viewingMember && (
        <MemberDetailModal
          member={viewingMember}
          onClose={() => setViewingMember(null)}
        />
      )}
    </div>
  );
};
