'use client';
import { useState, useEffect } from 'react';
import { Globe, Save, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { WebsiteSetting } from '../../lib/types';

export default function WebsiteCustomizationPage() {
  const [settings, setSettings] = useState<WebsiteSetting | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  async function loadSettings() {
    setLoading(true);
    try {
      const res = await apiRequest<{ settings: WebsiteSetting }>('/admin/website');
      setSettings(res.settings);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    setMessage('');
    try {
      const res = await apiRequest<{ settings: WebsiteSetting }>('/admin/website', {
        method: 'POST',
        body: JSON.stringify(settings)
      });
      setSettings(res.settings);
      setMessage('Website CMS settings published successfully! Changes reflected live on customer website.');
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading || !settings) return <div className="p-8 text-xs font-bold text-plum">Loading CMS...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Website Customization (CMS)</h1>
          <p className="text-xs text-gray-500">Edit shop address, contact links, announcement bar text and policy pages.</p>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl flex items-center gap-2">
          <CheckCircle2 size={18} /> {message}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Announcement Bar */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="font-bold text-sm text-charcoal uppercase tracking-wider">Announcement Bar Banner</h2>
          <div>
            <label className="block font-bold mb-1">Banner Announcement Text</label>
            <input
              type="text"
              value={settings.announcementBar?.text || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  announcementBar: { ...settings.announcementBar, text: e.target.value, enabled: true }
                })
              }
              className="w-full p-2.5 bg-ivory border rounded-xl"
            />
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="font-bold text-sm text-charcoal uppercase tracking-wider">Store Contact Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold mb-1">Shop Address</label>
              <input
                type="text"
                value={settings.contact?.shopAddress || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact!, shopAddress: e.target.value }
                  })
                }
                className="w-full p-2.5 bg-ivory border rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Contact Phone</label>
              <input
                type="text"
                value={settings.contact?.phone || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact!, phone: e.target.value }
                  })
                }
                className="w-full p-2.5 bg-ivory border rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">WhatsApp Business Number</label>
              <input
                type="text"
                value={settings.contact?.whatsapp || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact!, whatsapp: e.target.value }
                  })
                }
                className="w-full p-2.5 bg-ivory border rounded-xl"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Support Email</label>
              <input
                type="email"
                value={settings.contact?.email || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    contact: { ...settings.contact!, email: e.target.value }
                  })
                }
                className="w-full p-2.5 bg-ivory border rounded-xl"
              />
            </div>
          </div>
        </div>

        {/* Policies Content */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="font-bold text-sm text-charcoal uppercase tracking-wider">Policy Pages Content</h2>
          <div>
            <label className="block font-bold mb-1">About Us Content</label>
            <textarea
              rows={3}
              value={settings.policies?.aboutUs || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  policies: { ...settings.policies!, aboutUs: e.target.value }
                })
              }
              className="w-full p-2.5 bg-ivory border rounded-xl"
            />
          </div>
          <div>
            <label className="block font-bold mb-1">Return & Refund Policy</label>
            <textarea
              rows={3}
              value={settings.policies?.returnPolicy || ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  policies: { ...settings.policies!, returnPolicy: e.target.value }
                })
              }
              className="w-full p-2.5 bg-ivory border rounded-xl"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-plum text-white font-bold py-3.5 px-8 rounded-xl shadow hover:bg-opacity-95 flex items-center gap-2"
        >
          <Save size={18} /> {saving ? 'Publishing...' : 'Publish CMS Changes'}
        </button>
      </form>
    </div>
  );
}
