import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: "Lio's Motion Finder | Find Best Flight Deals",
  description: 'Compare flights across Google Flights, Skyscanner, Kayak & airlines. Smart scoring finds the best value.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
        <meta name="theme-color" content="#f97316" />
        <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>✈️</text></svg>" />
      </head>
      <body className="min-h-screen flex flex-col">{children}</body>
    </html>
  );
}
