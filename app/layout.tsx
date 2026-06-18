// app/layout.tsx
// Root layout — wraps every page with providers, fonts, and global styles.

import { restaurantConfig } from '@/config/restaurant';
import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import WhatsAppButton from '@/components/WhatsAppButton';

export const metadata: Metadata = {
  title: {
    default: `${restaurantConfig.name} — Modern Asian Fusion Restaurant`,
    template: `%s | ${restaurantConfig.name}`,
  },
  description:
    `${restaurantConfig.name} serves modern Asian fusion cuisine blending Japanese, Korean, Malaysian, Thai, and Western-inspired dishes. Order online, reserve a table, or enjoy dine-in.`,
  keywords: [
    'Asian fusion restaurant',
    'online ordering',
    'table reservation',
    'Japanese Korean Malaysian Thai food',
    'takeaway delivery',
    'modern Asian cuisine',
    restaurantConfig.name,
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_SITE_URL,
    title: `${restaurantConfig.name} — Modern Asian Fusion Restaurant`,
    description:
      'Modern Asian fusion dining. Order online, reserve your table, and enjoy bold Asian-inspired flavors made for today.',
    siteName: restaurantConfig.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${restaurantConfig.name} — Modern Asian Fusion Restaurant`,
    description: 'Modern Asian fusion dining — dine-in, takeaway, and delivery.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <WhatsAppButton />
        {/* Toast notifications */}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1C1C1E',
              color: '#FAFAF7',
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'var(--font-dm-sans)',
            },
            success: {
              iconTheme: { primary: '#4A7C59', secondary: '#FAFAF7' },
            },
            error: {
              iconTheme: { primary: '#C4623A', secondary: '#FAFAF7' },
            },
          }}
        />
      </body>
    </html>
  );
}
