import type { Metadata } from 'next';
import './globals.css';
import AdminLayout from '../components/AdminLayout';

export const metadata: Metadata = {
  title: 'Shivani Silks - Admin Portal',
  description: 'Executive Management Portal for Shivani Silks E-Commerce',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-ivory text-charcoal antialiased">
        <AdminLayout>{children}</AdminLayout>
      </body>
    </html>
  );
}
