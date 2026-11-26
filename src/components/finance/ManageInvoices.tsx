import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  Search,
  Plus,
  CheckCircle,
  XCircle,
  Printer,
  MessageCircle,
  ArrowUp,
  ArrowDown,
  Calendar,
  FileSpreadsheet
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { Invoice, InvoiceStatus, InvoiceCategory, PaymentMethod } from '../../types';
import { InvoiceReceiptModal } from './InvoiceReceiptModal';
import { formatINR, formatDateIndian, maskPhoneNumber } from '../../utils/formatters';

export const ManageInvoices: React.FC = () => {
  const {
    invoices,
    addInvoice,
    updateInvoiceStatus,
    members,
    staff,
    currentRole,
    currentBranch,
    privacyMode,
    requestPinVerification,
    addToast
  } = useGym();

  const [activeTab, setActiveTab] = useState<InvoiceStatus>('Pending For Approval');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [sortField, setSortField] = useState<keyof Invoice>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const [viewingReceipt, setViewingReceipt] = useState<Invoice | null>(null);
  const [isAddInvoiceOpen, setIsAddInvoiceOpen] = useState(false);

  const [newInv, setNewInv] = useState({
    memberId: '',
    category: 'Membership' as InvoiceCategory,
    packageDescription: 'Annual Prime Workout Membership',
    basePrice: 24000,
    discount: 2000,
    pastCredit: 0,
    receivedAmount: 22000,
    paymentMethod: 'UPI (GPay / PhonePe / Paytm)' as PaymentMethod,
    trainerId: '',
    paymentRef: 'UPI-UTR-',
    notes: ''
  });

  const pendingCount = invoices.filter((i) => i.status === 'Pending For Approval').length;
  const approvedCount = invoices.filter((i) => i.status === 'Approved').length;
  const discontinuedCount = invoices.filter((i) => i.status === 'Discontinued').length;

  const handleSort = (field: keyof Invoice) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleApproveInvoice = (invoice: Invoice) => {
    requestPinVerification(
      `Approve Tax Invoice (${invoice.id})`,
      `Financial authorization to approve receipt for ${invoice.memberName} (Receivable: ${formatINR(invoice.receivableAmount)}).`,
      () => {
        updateInvoiceStatus(invoice.id, 'Approved');
      }
    );
  };

  const handleDiscontinueInvoice = (invoice: Invoice) => {
    requestPinVerification(
      `Discontinue / Void Invoice (${invoice.id})`,
      `Voiding tax invoice for ${invoice.memberName}. This action is permanently audited.`,
      () => {
        updateInvoiceStatus(invoice.id, 'Discontinued');
      }
    );
  };

  const filteredInvoices = useMemo(() => {
    return invoices
      .filter((inv) => {
        if (inv.status !== activeTab) return false;

        const q = searchTerm.toLowerCase();
        const matchesQ =
          inv.id.toLowerCase().includes(q) ||
          inv.memberName.toLowerCase().includes(q) ||
          inv.contact.includes(q) ||
          inv.packageDescription.toLowerCase().includes(q);

        if (!matchesQ) return false;
        if (categoryFilter !== 'All' && inv.category !== categoryFilter) return false;
        if (fromDate && inv.date < fromDate) return false;
        if (toDate && inv.date > toDate) return false;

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
  }, [invoices, activeTab, searchTerm, categoryFilter, fromDate, toDate, sortField, sortOrder]);

  const totalEntries = filteredInvoices.length;
  const totalPages = Math.ceil(totalEntries / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedInvoices = filteredInvoices.slice(startIndex, startIndex + pageSize);

  const handleDirectWhatsAppShare = (inv: Invoice) => {
    const cleanPhone = inv.contact.replace(/\D/g, '');
    const msg = `*ABC FITNESS CLUB INVOICE RECEIPT*\n` +
      `Receipt No: *${inv.id}*\n` +
      `Member: *${inv.memberName}*\n` +
      `Package: ${inv.packageDescription}\n` +
      `Paid: *${formatINR(inv.receivedAmount)}*\n` +
      (inv.remainingBalance > 0 ? `Remaining Due: *${formatINR(inv.remainingBalance)}*\n` : '') +
      `Mode: ${inv.paymentMethod}\n` +
      `Digital Slip: https://abcfitness.in/receipt/${inv.id}`;

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
    addToast('success', 'WhatsApp Triggered', `Direct link created for ${inv.memberName}`);
  };

  const handleCreateInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetMember = members.find((m) => m.memberId === newInv.memberId);
    if (!targetMember) {
      alert('Please select a valid member.');
      return;
    }

    const receivable = Math.max(0, newInv.basePrice - newInv.discount - newInv.pastCredit);
    const remaining = Math.max(0, receivable - newInv.receivedAmount);
    const trainer = staff.find((s) => s.id === newInv.trainerId);

    addInvoice({
      date: new Date().toISOString().substring(0, 10),
      memberId: targetMember.memberId,
      memberName: targetMember.name,
      contact: targetMember.phone,
      category: newInv.category,
      packageDescription: newInv.packageDescription,
      basePrice: newInv.basePrice,
      discount: newInv.discount,
      pastCredit: newInv.pastCredit,
      receivableAmount: receivable,
      receivedAmount: newInv.receivedAmount,
      remainingBalance: remaining,
      status: currentRole === 'Super Admin' ? 'Approved' : 'Pending For Approval',
      trainerId: newInv.trainerId || undefined,
      trainerName: trainer?.name,
      paymentMethod: newInv.paymentMethod,
      sacCode: newInv.category === 'Store' ? '996211' : '999723',
      paymentRef: newInv.paymentRef,
      branchId: currentBranch.id,
      notes: newInv.notes
    });

    setIsAddInvoiceOpen(false);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Module Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">Billing & Invoice Management</h1>
            <p className="text-xs text-slate-400">
              GST-compliant invoicing, approval workflows, installment tracking & instant WhatsApp receipts
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsAddInvoiceOpen(true)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Generate Tax Invoice (+)</span>
        </button>
      </div>

      {/* Approval Workflow Tabs with Count Badges */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-1">
        <button
          onClick={() => {
            setActiveTab('Pending For Approval');
            setCurrentPage(1);
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'Pending For Approval'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <span>Pending For Approval</span>
          <span className="px-2 py-0.5 rounded-full bg-amber-500/30 text-amber-200 text-[10px]">
            {pendingCount}
          </span>
        </button>

        <button
          onClick={() => {
            setActiveTab('Approved');
            setCurrentPage(1);
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'Approved'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <span>Approved Invoices</span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/30 text-emerald-200 text-[10px]">
            {approvedCount}
          </span>
        </button>

        <button
          onClick={() => {
            setActiveTab('Discontinued');
            setCurrentPage(1);
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'Discontinued'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
              : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <span>Discontinued / Voided</span>
          <span className="px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-200 text-[10px]">
            {discontinuedCount}
          </span>
        </button>
      </div>

      {/* Filter and Date-Range Toolbar */}
      <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800 space-y-3 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by Invoice ID, Member Name, Mobile, or Package..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Categories</option>
              <option value="Membership">Membership</option>
              <option value="Personal Training">Personal Training</option>
              <option value="Store">Store / Retail</option>
              <option value="Registration">Registration Fee</option>
            </select>
          </div>

          <div className="flex gap-2 items-center lg:col-span-2">
            <input
              type="date"
              title="From Date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setCurrentPage(1);
              }}
              className="w-1/2 px-2 py-1.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-300 focus:outline-none"
            />
            <span className="text-slate-500">to</span>
            <input
              type="date"
              title="To Date"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setCurrentPage(1);
              }}
              className="w-1/2 px-2 py-1.5 bg-slate-950 border border-slate-700/80 rounded-xl text-slate-300 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Financial Columns Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/90 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px] whitespace-nowrap">
                <th
                  className="p-3 cursor-pointer hover:text-white select-none"
                  onClick={() => handleSort('id')}
                >
                  <div className="flex items-center gap-1">
                    <span>Invoice ID & Date</span>
                    {sortField === 'id' && (
                      sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-emerald-400" />
                    )}
                  </div>
                </th>

                <th
                  className="p-3 cursor-pointer hover:text-white select-none"
                  onClick={() => handleSort('memberName')}
                >
                  <div className="flex items-center gap-1">
                    <span>Member & Contact</span>
                    {sortField === 'memberName' && (
                      sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-emerald-400" /> : <ArrowDown className="w-3 h-3 text-emerald-400" />
                    )}
                  </div>
                </th>

                <th className="p-3">Category</th>
                <th className="p-3">Package Description</th>

                <th className="p-3 text-right">Base Price</th>
                <th className="p-3 text-right">Discount</th>
                <th className="p-3 text-right">Past Credit</th>
                <th className="p-3 text-right font-bold text-slate-200">Receivable</th>
                <th className="p-3 text-right font-bold text-emerald-400">Received</th>
                <th className="p-3 text-right font-bold text-rose-400">Balance</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Quick Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60 font-medium">
              {paginatedInvoices.length === 0 ? (
                <tr>
                  <td colSpan={12} className="p-8 text-center text-slate-500">
                    No invoices found under "{activeTab}".
                  </td>
                </tr>
              ) : (
                paginatedInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-800/50 transition-colors whitespace-nowrap">
                    <td className="p-3">
                      <div className="font-mono font-bold text-white">{inv.id}</div>
                      <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        <span>{formatDateIndian(inv.date)}</span>
                      </div>
                    </td>

                    <td className="p-3">
                      <div className="font-bold text-slate-200">{inv.memberName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {maskPhoneNumber(inv.contact, privacyMode)}
                      </div>
                    </td>

                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-800 text-slate-300 font-semibold text-[10px] border border-slate-700">
                        {inv.category}
                      </span>
                    </td>

                    <td className="p-3 max-w-[220px] truncate" title={inv.packageDescription}>
                      <span className="text-slate-300">{inv.packageDescription}</span>
                    </td>

                    <td className="p-3 text-right font-mono text-slate-300">
                      {formatINR(inv.basePrice)}
                    </td>

                    <td className="p-3 text-right font-mono text-emerald-400">
                      {inv.discount > 0 ? `-${formatINR(inv.discount)}` : '₹0'}
                    </td>

                    <td className="p-3 text-right font-mono text-blue-400">
                      {inv.pastCredit > 0 ? `-${formatINR(inv.pastCredit)}` : '₹0'}
                    </td>

                    <td className="p-3 text-right font-mono font-bold text-slate-100">
                      {formatINR(inv.receivableAmount)}
                    </td>

                    <td className="p-3 text-right font-mono font-bold text-emerald-400">
                      {formatINR(inv.receivedAmount)}
                    </td>

                    <td className="p-3 text-right font-mono font-bold">
                      {inv.remainingBalance > 0 ? (
                        <span className="text-rose-400">{formatINR(inv.remainingBalance)}</span>
                      ) : (
                        <span className="text-slate-500">₹0</span>
                      )}
                    </td>

                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        inv.status === 'Approved'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : inv.status === 'Pending For Approval'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      }`}>
                        {inv.status}
                      </span>
                    </td>

                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleDirectWhatsAppShare(inv)}
                          className="p-1.5 rounded-lg text-emerald-400 hover:text-white hover:bg-emerald-600 transition-colors"
                          title="Share WhatsApp Receipt"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setViewingReceipt(inv)}
                          className="p-1.5 rounded-lg text-cyan-400 hover:text-white hover:bg-cyan-600 transition-colors"
                          title="View & Print GST Tax Invoice"
                        >
                          <Printer className="w-4 h-4" />
                        </button>

                        {inv.status === 'Pending For Approval' && (
                          <button
                            onClick={() => handleApproveInvoice(inv)}
                            className="p-1.5 rounded-lg text-emerald-400 hover:bg-emerald-500/20 transition-colors"
                            title="Approve Invoice (Requires PIN)"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}

                        {inv.status !== 'Discontinued' && (
                          <button
                            onClick={() => handleDiscontinueInvoice(inv)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                            title="Discontinue / Void Invoice (Requires PIN)"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Server Pagination */}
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
            <span>entries</span>
            <span className="text-slate-600">|</span>
            <span>
              Showing {totalEntries === 0 ? 0 : startIndex + 1} to{' '}
              {Math.min(startIndex + pageSize, totalEntries)} of {totalEntries} invoices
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

      {viewingReceipt && (
        <InvoiceReceiptModal
          invoice={viewingReceipt}
          onClose={() => setViewingReceipt(null)}
        />
      )}

      {/* Add New Invoice Modal */}
      {isAddInvoiceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Generate GST Tax Invoice</h3>
              <button
                onClick={() => setIsAddInvoiceOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateInvoiceSubmit} className="space-y-3">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Select Member *</label>
                <select
                  required
                  value={newInv.memberId}
                  onChange={(e) => setNewInv({ ...newInv, memberId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                >
                  <option value="">Choose a member...</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.memberId}>
                      {m.name} ({m.memberId} - {m.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Category</label>
                  <select
                    value={newInv.category}
                    onChange={(e) => setNewInv({ ...newInv, category: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="Membership">Membership (SAC 999723)</option>
                    <option value="Personal Training">Personal Training</option>
                    <option value="Store">Store Retail (HSN 996211)</option>
                    <option value="Registration">Registration Fee</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Payment Method</label>
                  <select
                    value={newInv.paymentMethod}
                    onChange={(e) => setNewInv({ ...newInv, paymentMethod: e.target.value as any })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                  >
                    <option value="UPI (GPay / PhonePe / Paytm)">UPI (GPay / PhonePe / Paytm)</option>
                    <option value="Credit / Debit Card (POS Swipe)">Credit / Debit Card (POS Swipe)</option>
                    <option value="Cash (Front Counter)">Cash (Front Counter)</option>
                    <option value="Net Banking / IMPS">Net Banking / IMPS</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Package Description</label>
                <input
                  type="text"
                  required
                  value={newInv.packageDescription}
                  onChange={(e) => setNewInv({ ...newInv, packageDescription: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Base Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newInv.basePrice}
                    onChange={(e) => setNewInv({ ...newInv, basePrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Discount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={newInv.discount}
                    onChange={(e) => setNewInv({ ...newInv, discount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-emerald-400 font-mono"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Past Credit (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={newInv.pastCredit}
                    onChange={(e) => setNewInv({ ...newInv, pastCredit: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-blue-400 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Received Amount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newInv.receivedAmount}
                    onChange={(e) => setNewInv({ ...newInv, receivedAmount: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-300 block mb-1">Payment Ref / UPI UTR</label>
                  <input
                    type="text"
                    placeholder="e.g. UPI-UTR-32910..."
                    value={newInv.paymentRef}
                    onChange={(e) => setNewInv({ ...newInv, paymentRef: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Assigned Trainer (Optional)</label>
                <select
                  value={newInv.trainerId}
                  onChange={(e) => setNewInv({ ...newInv, trainerId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                >
                  <option value="">None / General Membership</option>
                  {staff
                    .filter((s) => s.role === 'Trainer')
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddInvoiceOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg"
                >
                  Create & Issue Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
