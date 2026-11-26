import React, { useState } from 'react';
import { X, Printer, MessageCircle, ShieldCheck, QrCode } from 'lucide-react';
import { Invoice } from '../../types';
import { useGym } from '../../context/GymContext';
import { formatINR, formatDateIndian } from '../../utils/formatters';

interface InvoiceReceiptModalProps {
  invoice: Invoice;
  onClose: () => void;
}

export const InvoiceReceiptModal: React.FC<InvoiceReceiptModalProps> = ({ invoice, onClose }) => {
  const { currentBranch, addToast } = useGym();
  const [printFormat, setPrintFormat] = useState<'a4' | 'thermal'>('a4');

  const handlePrint = () => {
    window.print();
  };

  // 18% GST calculation on Gym services (9% CGST + 9% SGST)
  // Assuming basePrice is inclusive of GST or taxable value
  const taxableValue = Math.round((invoice.receivableAmount / 1.18) * 100) / 100;
  const totalGst = Math.round((invoice.receivableAmount - taxableValue) * 100) / 100;
  const cgst = Math.round((totalGst / 2) * 100) / 100;
  const sgst = cgst;

  const handleWhatsAppReceipt = () => {
    const cleanPhone = invoice.contact.replace(/\D/g, '');
    const message = `*ABC FITNESS CLUB — OFFICIAL GST TAX INVOICE*\n` +
      `Receipt No: *${invoice.id}*\n` +
      `Date: ${formatDateIndian(invoice.date)}\n` +
      `Billed To: *${invoice.memberName}* (${invoice.memberId})\n` +
      `Description: ${invoice.packageDescription}\n` +
      `SAC Code: ${invoice.sacCode || '999723'}\n` +
      `------------------------------------\n` +
      `Package Price: ${formatINR(invoice.basePrice)}\n` +
      (invoice.discount > 0 ? `Discount: -${formatINR(invoice.discount)}\n` : '') +
      (invoice.pastCredit > 0 ? `Past Credit: -${formatINR(invoice.pastCredit)}\n` : '') +
      `Taxable Value: ${formatINR(taxableValue, true)}\n` +
      `CGST (9%): ${formatINR(cgst, true)}\n` +
      `SGST (9%): ${formatINR(sgst, true)}\n` +
      `*Total Amount Paid:* ${formatINR(invoice.receivedAmount)}\n` +
      (invoice.remainingBalance > 0 ? `*Balance Due:* ${formatINR(invoice.remainingBalance)}\n` : '') +
      `Payment Mode: ${invoice.paymentMethod}\n` +
      (invoice.paymentRef ? `Ref / UTR: ${invoice.paymentRef}\n` : '') +
      `GSTIN: ${currentBranch.gstin}\n` +
      `------------------------------------\n` +
      `Thank you for training with ABC Fitness! Stay strong! 💪`;

    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
    addToast('success', 'WhatsApp Receipt Dispatched', `Invoice ${invoice.id} shared via WhatsApp.`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[94vh] flex flex-col">
        {/* Top Action Bar (hidden on print) */}
        <div className="no-print p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
              {invoice.id}
            </span>
            <span className="text-xs text-slate-300 font-medium">GST Tax Invoice</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleWhatsAppReceipt}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Share on WhatsApp</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border border-slate-700"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Tax Invoice Sheet (Rendered clean on paper & screen) */}
        <div className="p-6 sm:p-8 overflow-y-auto bg-white text-slate-900 font-sans print:p-0">
          {/* Header */}
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5">
            <div className="space-y-1">
              <h1 className="text-xl font-black tracking-tight text-slate-900">
                ABC FITNESS CLUB PRIVATE LIMITED
              </h1>
              <p className="text-xs text-slate-600 font-medium">{currentBranch.name}</p>
              <p className="text-xs text-slate-600 max-w-sm">{currentBranch.address}</p>
              <p className="text-xs text-slate-600">Ph: {currentBranch.phone} • Email: billing@{currentBranch.code.toLowerCase()}.abcfitness.in</p>
              <div className="pt-1 text-[11px] font-mono font-bold text-slate-800">
                <span>GSTIN: {currentBranch.gstin}</span>
                <span className="mx-2">|</span>
                <span>State: {currentBranch.state} (Code: 27)</span>
              </div>
            </div>

            <div className="text-right space-y-1">
              <span className="inline-block px-3 py-1 bg-slate-100 border border-slate-300 font-mono font-bold text-slate-900 text-xs rounded">
                TAX INVOICE
              </span>
              <p className="text-xs font-mono font-bold text-slate-900 mt-1">Invoice: {invoice.id}</p>
              <p className="text-xs text-slate-600">Date: {formatDateIndian(invoice.date)}</p>
              <p className="text-xs text-slate-600 font-mono">SAC: {invoice.sacCode || '999723'}</p>
              <div className="pt-1">
                <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                  invoice.status === 'Approved'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : invoice.status === 'Pending For Approval'
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : 'bg-rose-100 text-rose-800 border border-rose-300'
                }`}>
                  {invoice.status}
                </span>
              </div>
            </div>
          </div>

          {/* Billed To & Payment Details */}
          <div className="grid grid-cols-2 gap-4 py-4 border-b border-slate-200 text-xs">
            <div>
              <span className="font-bold uppercase tracking-wider text-slate-400 text-[10px] block mb-1">
                Billed To (Member Details):
              </span>
              <p className="font-bold text-sm text-slate-900">{invoice.memberName}</p>
              <p className="text-slate-600 font-mono text-[11px]">Member ID: {invoice.memberId}</p>
              <p className="text-slate-600">Contact: {invoice.contact}</p>
              <p className="text-slate-500 text-[11px]">Place of Supply: {currentBranch.state} (27)</p>
            </div>

            <div className="text-right space-y-1">
              <span className="font-bold uppercase tracking-wider text-slate-400 text-[10px] block mb-1">
                Payment Particulars:
              </span>
              <p className="font-semibold text-slate-800">Mode: {invoice.paymentMethod}</p>
              {invoice.paymentRef && (
                <p className="font-mono text-slate-600 text-[11px]">Ref / UTR: {invoice.paymentRef}</p>
              )}
              {invoice.trainerName && (
                <p className="text-slate-600">Assigned Coach: {invoice.trainerName}</p>
              )}
              {invoice.notes && (
                <p className="text-slate-500 italic text-[11px]">Remark: {invoice.notes}</p>
              )}
            </div>
          </div>

          {/* Line Item Table */}
          <div className="py-4 border-b border-slate-200">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-300 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                  <th className="py-2 px-2">#</th>
                  <th className="py-2">Description of Services</th>
                  <th className="py-2 text-center">SAC Code</th>
                  <th className="py-2 text-right">Base Amount</th>
                  <th className="py-2 text-right">Discount</th>
                  <th className="py-2 text-right">Taxable Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 px-2 font-mono text-slate-500">1</td>
                  <td className="py-3">
                    <span className="font-bold text-slate-900 block">{invoice.packageDescription}</span>
                    <span className="text-[11px] text-slate-500">Category: {invoice.category}</span>
                  </td>
                  <td className="py-3 text-center font-mono text-slate-700">{invoice.sacCode || '999723'}</td>
                  <td className="py-3 text-right font-mono text-slate-700">{formatINR(invoice.basePrice)}</td>
                  <td className="py-3 text-right font-mono text-emerald-700">
                    {invoice.discount > 0 ? `-${formatINR(invoice.discount)}` : '₹0'}
                  </td>
                  <td className="py-3 text-right font-mono font-bold text-slate-900">
                    {formatINR(taxableValue, true)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* GST Calculation & Grand Total Section */}
          <div className="py-4 grid grid-cols-2 gap-6 items-start border-b border-slate-200">
            {/* UPI QR & Bank Box */}
            <div className="p-3 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5 text-[11px]">
              <span className="font-bold uppercase tracking-wider text-slate-600 block">
                Instant UPI Payment:
              </span>
              <p className="font-mono font-semibold text-emerald-800">VPA: {currentBranch.upiId}</p>
              <p className="text-slate-500 text-[10px]">
                Scan through GPay, PhonePe, Paytm, or BHIM to settle any remaining installment dues.
              </p>
            </div>

            {/* Tax Computation */}
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Taxable Amount:</span>
                <span className="font-mono">{formatINR(taxableValue, true)}</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Central GST (CGST @ 9%):</span>
                <span className="font-mono">{formatINR(cgst, true)}</span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>State GST (SGST @ 9%):</span>
                <span className="font-mono">{formatINR(sgst, true)}</span>
              </div>

              <div className="flex justify-between text-slate-900 font-bold border-t border-slate-300 pt-2 text-sm">
                <span>Total Invoice Value:</span>
                <span className="font-mono text-slate-900">{formatINR(invoice.receivableAmount)}</span>
              </div>

              <div className="flex justify-between text-emerald-800 font-bold bg-emerald-50 p-2 rounded border border-emerald-200">
                <span>Amount Received:</span>
                <span className="font-mono">{formatINR(invoice.receivedAmount)}</span>
              </div>

              {invoice.remainingBalance > 0 && (
                <div className="flex justify-between text-rose-800 font-bold bg-rose-50 p-2 rounded border border-rose-200">
                  <span>Balance Due:</span>
                  <span className="font-mono">{formatINR(invoice.remainingBalance)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Terms & Authorized Signature */}
          <div className="pt-4 flex justify-between items-end text-[10px] text-slate-500">
            <div className="space-y-1 max-w-sm">
              <p className="font-semibold text-slate-700">Terms & Conditions:</p>
              <p>1. Membership fees are non-refundable. Transfers allowed subject to club policy.</p>
              <p>2. Locker keys must be returned upon pass expiration.</p>
              <p>3. This is an electronically generated tax invoice and does not require physical stamp.</p>
            </div>

            <div className="text-center space-y-1">
              <div className="h-10 flex items-center justify-center font-serif italic text-slate-700 text-sm">
                Pooja Nair / Vikram Rathore
              </div>
              <div className="border-t border-slate-400 pt-1 w-44 font-semibold text-slate-700">
                Authorized Signatory
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
