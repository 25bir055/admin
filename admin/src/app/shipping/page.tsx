'use client';
import { Truck, CheckCircle2, Globe, Shield } from 'lucide-react';

export default function ShippingPage() {
  const carriers = [
    { name: 'Delhivery', status: 'Active (Manual/API ready)', logo: '🚚' },
    { name: 'Shiprocket', status: 'API Configurable', logo: '🚀' },
    { name: 'DTDC Express', status: 'Active', logo: '📦' },
    { name: 'Blue Dart', status: 'API Configurable', logo: '✈️' },
    { name: 'India Post Speed Post', status: 'Active', logo: '📮' }
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-serif text-3xl font-bold text-plum">Delivery Partner Integration</h1>
        <p className="text-xs text-gray-500">
          Modular logistics integration for automatic shipment creation, AWB generation and carrier tracking.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {carriers.map((c, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{c.logo}</span>
              <div>
                <h3 className="font-bold text-sm text-charcoal">{c.name}</h3>
                <p className="text-xs text-emerald-700 font-semibold">{c.status}</p>
              </div>
            </div>
            <span className="text-xs bg-ivory border px-3 py-1 rounded-xl font-bold text-plum">Configured</span>
          </div>
        ))}
      </div>
    </div>
  );
}
