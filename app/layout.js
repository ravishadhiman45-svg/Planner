import './globals.css';

export const metadata = { title: 'My Syllabus' };
export const viewport = { width: 'device-width', initialScale: 1 };

// runs before first paint, so a dark-theme user never sees a white flash
const setTheme = `try{var t=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: setTheme }} /></head>
      <body>{children}</body>
    </html>
  );
}
