'use client';
import { useState, useEffect } from 'react';

const TRACKING_STAGES = [
  'Order Placed',
  'Order Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered'
];

const normalizeStage = (status: string) => {
  if (status === 'Processing') return 'Order Placed';
  return status;
};

const formatDate = (s?: string) => {
  if (!s) return '';
  return new Date(s).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata'
  });
};

type TrackingItem = {
  name: string;
  qty: number;
  price?: number;
  image?: string;
};

type Tracking = {
  orderNo: string;
  status: string;
  estimatedDelivery: string;
  actualDelivery?: string;
  payment: string;
  carrier?: string;
  trackingNo?: string;
  trackingUrl?: string;
  isGiftWrapped?: boolean;
  giftMessage?: string;
  returnStatus?: string;
  refundStatus?: string;
  items: TrackingItem[];
  history: { status: string; at: string }[];
};

export default function TrackOrderPage() {
  const [orderNo, setOrderNo] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState<Tracking>();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const orderParam = params.get('order');
    if (orderParam) setOrderNo(orderParam.toUpperCase());
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setResult(undefined);

    try {
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api/v1/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNo: orderNo.trim().toUpperCase(), phone: phone.trim() })
      });

      if (!res.ok) {
        throw new Error(
          res.status === 429
            ? 'Too many attempts. Please wait a minute and try again.'
            : 'Invalid Order ID or Mobile Number. Please check your order confirmation details.'
        );
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError((err as Error).message || 'Unable to track order. Please check connection.');
    } finally {
      setBusy(false);
    }
  }

  const currentStage = result ? normalizeStage(result.status) : '';
  const currentStageIndex = TRACKING_STAGES.indexOf(currentStage);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 text-charcoal">
      <div className="text-center max-w-xl mx-auto mb-8">
        <h1 className="font-display text-4xl text-plum font-bold tracking-tight">Track Your Order</h1>
        <p className="mt-2 text-sm text-muted">
          Enter your Shivani Silks Order ID and 10-digit mobile number to view live shipment timeline.
        </p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-line mb-8">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Order ID</label>
            <input
              required
              type="text"
              value={orderNo}
              onChange={(e) => setOrderNo(e.target.value.toUpperCase())}
              placeholder="e.g. SS1234567890"
              className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-plum focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Mobile Number</label>
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile"
              pattern="[6-9][0-9]{9}"
              className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-plum focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full bg-plum text-white font-medium py-3 px-6 rounded-lg hover:bg-opacity-95 transition-all shadow-md disabled:opacity-50"
          >
            {busy ? 'Verifying...' : result ? 'Refresh Status' : 'Track Order'}
          </button>
        </form>
        {error && (
          <div role="alert" className="mt-4 p-3 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm">
            {error}
          </div>
        )}
      </div>

      {result && (
        <section className="bg-white rounded-2xl shadow-md border border-line overflow-hidden">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-plum to-charcoal p-6 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase bg-gold text-charcoal font-bold px-2.5 py-1 rounded">
                  Order #{result.orderNo}
                </span>
                <span className={`text-xs px-2.5 py-1 rounded font-semibold ${result.payment === 'paid' ? 'bg-emerald-500 text-white' : 'bg-amber-400 text-charcoal'}`}>
                  Payment: {result.payment.toUpperCase()}
                </span>
              </div>
              <h2 className="text-2xl font-display font-bold mt-2">Current Status: {result.status}</h2>
            </div>
            <div className="text-left md:text-right">
              <p className="text-xs text-gray-300 uppercase">Estimated Delivery</p>
              <p className="text-lg font-bold text-amber-300">{formatDate(result.estimatedDelivery)}</p>
            </div>
          </div>

          {/* Amazon-style Visual Timeline */}
          <div className="p-6 md:p-8 border-b border-line">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-6">Delivery Progress</h3>

            <div className="relative">
              {/* Progress line */}
              <div className="hidden md:block absolute top-4 left-6 right-6 h-1 bg-gray-200 -z-0">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500"
                  style={{
                    width: `${Math.max(0, (currentStageIndex / (TRACKING_STAGES.length - 1)) * 100)}%`
                  }}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-6 gap-4 relative z-10">
                {TRACKING_STAGES.map((stageName, idx) => {
                  const isCompleted = currentStageIndex >= idx;
                  const isCurrent = currentStageIndex === idx;
                  const event = result.history.find((h) => normalizeStage(h.status) === stageName);

                  return (
                    <div key={stageName} className="flex md:flex-col items-center gap-4 md:gap-2 text-left md:text-center">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all shadow ${
                          isCompleted
                            ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                            : 'bg-gray-100 text-gray-400 border border-gray-300'
                        } ${isCurrent ? 'ring-4 ring-plum text-white bg-plum' : ''}`}
                      >
                        {isCompleted ? '✓' : idx + 1}
                      </div>

                      <div className="flex-1 md:flex-none">
                        <p className={`text-xs font-bold ${isCurrent ? 'text-plum font-extrabold' : isCompleted ? 'text-emerald-700' : 'text-gray-400'}`}>
                          {stageName}
                        </p>
                        {event && (
                          <p className="text-[10px] text-gray-500 mt-0.5">
                            {formatDate(event.at)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Courier & Tracking Details */}
          {result.trackingNo && (
            <div className="p-6 bg-amber-50/50 border-b border-line flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">Shipment & Courier Information</p>
                <p className="text-sm mt-1">
                  Courier Partner: <span className="font-semibold text-charcoal">{result.carrier || 'Delhivery'}</span>
                </p>
                <p className="text-sm">
                  Tracking / AWB No: <span className="font-mono font-semibold text-charcoal">{result.trackingNo}</span>
                </p>
              </div>

              {result.trackingUrl && (
                <a
                  href={result.trackingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-plum hover:bg-opacity-90 text-white font-medium text-xs py-2.5 px-4 rounded-lg transition-colors flex items-center gap-1"
                >
                  Live Courier Tracking ↗
                </a>
              )}
            </div>
          )}

          {/* Order Items */}
          <div className="p-6">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 mb-4">Items in Order</h3>
            <div className="divide-y divide-gray-100 border rounded-xl overflow-hidden">
              {result.items.map((item, i) => (
                <div key={i} className="p-4 flex items-center justify-between bg-white hover:bg-gray-50/50">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center font-display font-bold text-plum">
                      SS
                    </div>
                    <div>
                      <p className="font-medium text-sm text-charcoal">{item.name}</p>
                      <p className="text-xs text-muted">Quantity: {item.qty}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
