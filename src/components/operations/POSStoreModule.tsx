import React, { useState } from 'react';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Package,
  CreditCard
} from 'lucide-react';
import { useGym } from '../../context/GymContext';
import { Product, PaymentMethod } from '../../types';
import { formatINR } from '../../utils/formatters';

export const POSStoreModule: React.FC = () => {
  const {
    products,
    cart,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    checkoutCart,
    members
  } = useGym();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedMemberId, setSelectedMemberId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI (GPay / PhonePe / Paytm)');
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const filteredProducts = products.filter(
    (p) => selectedCategory === 'All' || p.category === selectedCategory
  );

  const handleOpenCheckout = () => {
    if (cart.length === 0) return;
    setIsCheckoutModalOpen(true);
  };

  const handleConfirmCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const mem = members.find((m) => m.memberId === selectedMemberId);
    checkoutCart(
      mem ? mem.memberId : 'WALK-IN',
      mem ? mem.name : 'Walk-in Retail Guest',
      paymentMethod
    );
    setIsCheckoutModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-800 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">POS Store & Supplements Counter</h1>
            <p className="text-xs text-slate-400">
              Retail billing for Whey Isolate, Creatine, Gym Apparel, Shaker Bottles & Energy Drinks
            </p>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(['All', 'Supplements', 'Apparel', 'Drinks', 'Accessories'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-semibold border transition-all ${
                selectedCategory === cat
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Store Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Catalog Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 shadow-xl flex flex-col justify-between group transition-all"
            >
              <div>
                <div className="relative overflow-hidden rounded-xl h-36 bg-slate-950 mb-3">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur text-[10px] font-mono text-slate-300 border border-slate-700">
                    {product.category}
                  </span>
                  {product.stock <= 20 && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-rose-500/80 text-[10px] font-bold text-white">
                      Low: {product.stock} left
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-slate-100 text-xs line-clamp-2 leading-snug">
                  {product.name}
                </h3>
                <span className="text-[10px] text-slate-400 font-mono block mt-1">
                  SKU: {product.sku} • Stock: {product.stock} units
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                <span className="font-mono font-black text-amber-400 text-base">
                  {formatINR(product.price)}
                </span>
                <button
                  onClick={() => addToCart(product)}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1 shadow transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add to Register</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* POS Cart Sidebar Register */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col justify-between h-fit sticky top-20 space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-white text-sm">POS Counter Register</h3>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                {totalItemsCount} items
              </span>
            </div>

            <div className="divide-y divide-slate-800/60 max-h-72 overflow-y-auto mt-3">
              {cart.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Register is empty. Click "Add to Register" on products.
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.product.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="truncate flex-1">
                      <span className="font-semibold text-slate-200 block truncate">
                        {item.product.name}
                      </span>
                      <span className="text-[11px] text-amber-400 font-mono">
                        {formatINR(item.product.price)} each
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center font-mono font-bold text-white">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                        className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="p-1 rounded text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-3 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal:</span>
              <span className="font-mono text-slate-200">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>GST Included (18%):</span>
              <span className="font-mono text-slate-200">{formatINR(Math.round((subtotal * 0.18) / 1.18))}</span>
            </div>
            <div className="flex justify-between text-white font-bold text-base border-t border-slate-800 pt-2">
              <span>Total Payable:</span>
              <span className="font-mono text-emerald-400">{formatINR(subtotal)}</span>
            </div>

            <div className="pt-2">
              <button
                disabled={cart.length === 0}
                onClick={handleOpenCheckout}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold rounded-xl text-sm transition-all shadow flex items-center justify-center gap-2"
              >
                <CreditCard className="w-4 h-4" />
                <span>Instant Checkout & GST Slip</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Dialog Modal */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">Complete Retail POS Sale</h3>
              <button onClick={() => setIsCheckoutModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleConfirmCheckout} className="space-y-4">
              <div>
                <label className="font-semibold text-slate-300 block mb-1">Customer / Member Account:</label>
                <select
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white"
                >
                  <option value="">Walk-in Retail Guest (Cash/UPI Receipt)</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.memberId}>
                      {m.name} ({m.memberId} - {m.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 block mb-1">Payment Method:</label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      'UPI (GPay / PhonePe / Paytm)',
                      'Credit / Debit Card (POS Swipe)',
                      'Cash (Front Counter)',
                      'Net Banking / IMPS'
                    ] as const
                  ).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`p-2.5 rounded-xl border text-center font-semibold transition-all text-[11px] ${
                        paymentMethod === method
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex justify-between items-center text-sm">
                <span className="font-bold text-slate-300">Total Billed:</span>
                <span className="font-mono font-black text-emerald-400 text-lg">{formatINR(subtotal)}</span>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCheckoutModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg"
                >
                  Print GST Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
