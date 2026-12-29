import './globals.css';
import { StoreProvider } from '@/components/Store';
import Shell from '@/components/Shell';

export const metadata = { title: 'Study Planner', description: 'Personal exam preparation and study tracker' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <body>
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
