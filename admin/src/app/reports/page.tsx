'use client';
import { TrendingUp, FileSpreadsheet, FileText, Download } from 'lucide-react';

export default function ReportsPage() {
  const reports = [
    { title: 'Products Catalog Export', type: 'products', format: 'Excel (.xlsx)', endpoint: 'http://localhost:5000/api/v1/admin/reports/excel/products' },
    { title: 'Orders & Sales Master Report', type: 'orders', format: 'Excel (.xlsx)', endpoint: 'http://localhost:5000/api/v1/admin/reports/excel/orders' },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-serif text-3xl font-bold text-plum">Reports & Business Analytics</h1>
        <p className="text-xs text-gray-500">Downloadable PDF and Excel reports generated from live Supabase PostgreSQL database records.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reports.map((r, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 bg-plum/10 text-plum rounded-xl flex items-center justify-center mb-3">
                <FileSpreadsheet size={20} />
              </div>
              <h3 className="font-bold text-base text-charcoal">{r.title}</h3>
              <p className="text-xs text-gray-400 mt-1">Format: {r.format}</p>
            </div>

            <a
              href={r.endpoint}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 bg-plum text-white text-xs font-bold py-3 px-4 rounded-xl hover:bg-opacity-95 text-center flex items-center justify-center gap-2 shadow"
            >
              <Download size={16} /> Download Report
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
