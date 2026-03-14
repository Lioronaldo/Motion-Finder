'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { searchAirports } from '@/lib/airports';
import { Airport } from '@/lib/types';

export default function HomePage() {
  const router = useRouter();
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [originCode, setOriginCode] = useState('');
  const [destCode, setDestCode] = useState('');
  const [departDate, setDepartDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [isOneWay, setIsOneWay] = useState(false);
  const [originResults, setOriginResults] = useState<Airport[]>([]);
  const [destResults, setDestResults] = useState<Airport[]>([]);
  const [showOrigin, setShowOrigin] = useState(false);
  const [showDest, setShowDest] = useState(false);
  const originRef = useRef<HTMLDivElement>(null);
  const destRef = useRef<HTMLDivElement>(null);

  // Set default dates
  useEffect(() => {
    const today = new Date();
    const dep = new Date(today.setDate(today.getDate() + 30));
    const ret = new Date(dep);
    ret.setDate(ret.getDate() + 7);
    setDepartDate(dep.toISOString().split('T')[0]);
    setReturnDate(ret.toISOString().split('T')[0]);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (originRef.current && !originRef.current.contains(e.target as Node)) setShowOrigin(false);
      if (destRef.current && !destRef.current.contains(e.target as Node)) setShowDest(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleOriginChange = (val: string) => {
    setOrigin(val);
    setOriginCode('');
    const results = searchAirports(val);
    setOriginResults(results);
    setShowOrigin(results.length > 0);
  };

  const handleDestChange = (val: string) => {
    setDestination(val);
    setDestCode('');
    const results = searchAirports(val);
    setDestResults(results);
    setShowDest(results.length > 0);
  };

  const selectOrigin = (a: Airport) => {
    setOrigin(`${a.city} (${a.code})`);
    setOriginCode(a.code);
    setShowOrigin(false);
  };

  const selectDest = (a: Airport) => {
    setDestination(`${a.city} (${a.code})`);
    setDestCode(a.code);
    setShowDest(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!originCode || !destCode || !departDate) return;
    const params = new URLSearchParams({
      origin: originCode,
      destination: destCode,
      departDate,
      ...(returnDate && !isOneWay && { returnDate }),
      passengers: passengers.toString(),
      cabinClass: 'economy',
      checkedBags: '1',
    });
    router.push(`/results?${params.toString()}`);
  };

  const swapAirports = () => {
    const tempName = origin;
    const tempCode = originCode;
    setOrigin(destination);
    setOriginCode(destCode);
    setDestination(tempName);
    setDestCode(tempCode);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">✈️</span>
            <span className="font-bold text-lg">Lio&apos;s Motion</span>
          </Link>
          <Link href="/privacy" className="text-sm text-muted hover:text-foreground">Privacy</Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-20">
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Find Your Perfect <span className="text-primary">Flight</span>
            </h1>
            <p className="text-lg text-muted max-w-2xl mx-auto">
              Compare prices across Google Flights, Skyscanner, Kayak & airlines. Our smart scoring finds the best value, not just the cheapest price.
            </p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSubmit} className="bg-card rounded-2xl p-6 md:p-8 border border-border shadow-xl max-w-4xl mx-auto">
            {/* Trip Type */}
            <div className="flex gap-4 mb-6">
              <button type="button" onClick={() => setIsOneWay(false)} className={`px-4 py-2 rounded-lg font-medium transition ${!isOneWay ? 'bg-primary text-white' : 'bg-secondary text-muted'}`}>
                Round Trip
              </button>
              <button type="button" onClick={() => setIsOneWay(true)} className={`px-4 py-2 rounded-lg font-medium transition ${isOneWay ? 'bg-primary text-white' : 'bg-secondary text-muted'}`}>
                One Way
              </button>
            </div>

            {/* Airports */}
            <div className="grid md:grid-cols-2 gap-4 mb-4">
              <div ref={originRef} className="relative">
                <label className="block text-sm text-muted mb-1">From</label>
                <input
                  type="text"
                  value={origin}
                  onChange={(e) => handleOriginChange(e.target.value)}
                  onFocus={() => originResults.length > 0 && setShowOrigin(true)}
                  placeholder="City or airport"
                  className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-primary"
                  required
                />
                {showOrigin && (
                  <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-xl shadow-2xl max-h-60 overflow-auto">
                    {originResults.map((a) => (
                      <button key={a.code} type="button" onClick={() => selectOrigin(a)} className="w-full text-left px-4 py-3 hover:bg-secondary flex justify-between items-center">
                        <span>{a.city}, {a.country}</span>
                        <span className="text-primary font-bold">{a.code}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative flex items-end gap-2">
                <button type="button" onClick={swapAirports} className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 top-1/2 z-10 bg-primary text-white w-10 h-10 rounded-full flex items-center justify-center shadow-lg hover:bg-primary-hover md:block hidden">
                  ⇄
                </button>
                <div ref={destRef} className="relative flex-1">
                  <label className="block text-sm text-muted mb-1">To</label>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => handleDestChange(e.target.value)}
                    onFocus={() => destResults.length > 0 && setShowDest(true)}
                    placeholder="City or airport"
                    className="w-full bg-secondary border border-border rounded-xl px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  {showDest && (
                    <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-xl shadow-2xl max-h-60 overflow-auto">
                      {destResults.map((a) => (
                        <button key={a.code} type="button" onClick={() => selectDest(a)} className="w-full text-left px-4 py-3 hover:bg-secondary flex justify-between items-center">
                          <span>{a.city}, {a.country}</span>
                          <span className="text-primary font-bold">{a.code}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Dates & Passengers */}
            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm text-muted mb-1">Departure</label>
                <input type="date" value={departDate} onChange={(e) => setDepartDate(e.target.value)} className="w-full bg-secondary border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" required />
              </div>
              {!isOneWay && (
                <div>
                  <label className="block text-sm text-muted mb-1">Return</label>
                  <input type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)} min={departDate} className="w-full bg-secondary border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
              )}
              <div>
                <label className="block text-sm text-muted mb-1">Passengers</label>
                <select value={passengers} onChange={(e) => setPassengers(Number(e.target.value))} className="w-full bg-secondary border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <option key={n} value={n}>{n} {n === 1 ? 'Passenger' : 'Passengers'}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Submit */}
            <button type="submit" disabled={!originCode || !destCode || !departDate} className="w-full bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-lg py-4 rounded-xl transition shadow-lg shadow-primary/25">
              🔍 Find Flights
            </button>
          </form>

          {/* Features */}
          <div className="grid md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto text-center">
            {[
              { icon: '⚡', title: 'Smart Scoring', desc: 'We rank by value, not just price' },
              { icon: '🌍', title: 'All Sites', desc: 'Compare Google, Skyscanner, Kayak' },
              { icon: '✈️', title: 'Book Direct', desc: 'Links straight to airlines' },
              { icon: '🧳', title: 'Baggage Info', desc: 'Know what\'s included' },
            ].map((f) => (
              <div key={f.title}>
                <div className="text-3xl mb-2">{f.icon}</div>
                <h3 className="font-semibold mb-1">{f.title}</h3>
                <p className="text-sm text-muted">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-primary font-semibold mb-4">✨ Thank you for using this. Make sure you don&apos;t miss any motion this year! ✨</p>
          <p className="text-xs text-muted max-w-2xl mx-auto mb-4">
            <strong>Disclaimer:</strong> Prices shown are estimates. We redirect you to third-party providers to complete booking. We may earn a commission from some links.
          </p>
          <div className="flex justify-center gap-4 text-sm text-muted">
            <Link href="/privacy" className="hover:text-foreground">Privacy Policy</Link>
            <span>•</span>
            <span>© {new Date().getFullYear()} Lio&apos;s Motion Finder</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
