import type { Metadata } from 'next';
import './globals.css';
import { SavedItemsProvider } from '@/providers/SavedItemsProvider';
import AppShell from '@/components/layout/AppShell';

export const metadata: Metadata = {
  title: 'IdeaValidator - Content Dashboard',
  description: 'Discover, save, and transform content into engaging social media hooks',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <SavedItemsProvider>
          <AppShell>
            {children}
          </AppShell>
        </SavedItemsProvider>
      </body>
    </html>
  );
}
