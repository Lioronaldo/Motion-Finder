'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { generateFlights, sortFlights } from '@/lib/flights';
import { getAirportByCode } from '@/lib/airports';
import { Flight, SortOption } from '@/lib/types';
import { formatDuration, formatDateDisplay } from '@/lib/utils';

function FlightCard({ flight, isBest }: { flight: Flight; isBest: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const seg = flight.outbound.segments[0];
  const lastSeg = flight.outbound.segments[flight.outbound.segments.length - 1];
  
  return (
    <div className={`bg-card rounded-2xl border ${isBest ? 'border-primary ring-2 ring-primary/20' : 'border-border'} overflow-hidden`}>
      {isBest && (
        <div className="bg-primary px-4 py-2 text-sm font-semibold flex items-center gap-2">
          🏆 Best Deal • {flight.scoreReasons.join(' • ')}
        </div>
      )}
      <div className="p-4 md:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4">
          {/* Flight Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center font-bold text-sm">
                {flight.airlines[0]}
              </div>
              <div>
                <p className="font-semibold">{seg.airline}</p>
                <p className="text-xs text-muted">{flight.outbound.segments.map(s => s.flightNumber).join(' → ')}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold">{seg.departure.time}</p>
                <p className="text-sm font-medium">{seg.departure.airport}</p>
              </div>
              <div className="flex-1 px-4">
                <div className="text-center text-sm text-muted mb-1">{formatDuration(flight.outbound.totalDuration)}</div>
                <div className="h-0.5 bg-border relative">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-card px-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded ${flight.outbound.stops === 0 ? 'bg-success/20 text-success' : 'bg-secondary text-muted'}`}>
                      {flight.outbound.stops === 0 ? 'Direct' : `${flight.outbound.stops} stop`}
                    </span>
                  </div>
                </div>
                {flight.outbound.layovers.length > 0 && (
                  <p className="text-xs text-center text-muted mt-1">{flight.outbound.layovers.map(l => l.airport).join(', ')}</p>
                )}
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold">{lastSeg.arrival.time}</p>
                <p className="text-sm font-medium">{lastSeg.arrival.airport}</p>
              </div>
            </div>
            
            {flight.inbound && (
              <div className="mt-4 pt-4 border-t border-border text-sm">
                <span className="text-muted">Return: </span>
                <span className="font-medium">{flight.inbound.segments[0].departure.time}</span>
                <span className="text-muted"> → </span>
                <span className="font-medium">{flight.inbound.segments[flight.inbound.segments.length - 1].arrival.time}</span>
                <span className="text-muted ml-2">({formatDuration(flight.inbound.totalDuration)})</span>
              </div>
            )}
          </div>
          
          {/* Price & Book */}
          <div className="flex flex-row lg:flex-col items-center lg:items-end gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-border lg:pl-6">
            <div className="flex items-center gap-2 text-sm">
              <span title="Carry-on">{flight.baggage.carryOn ? '✅' : '❌'} 🎒</span>
              <span title="Checked bag">{flight.baggage.checked ? '✅' : `€${flight.baggage.checkedPrice || '?'}`} 🧳</span>
            </div>
            <div className="text-right">
              <p className="text-2xl md:text-3xl font-bold">€{flight.price.amount}</p>
              <p className="text-xs text-muted">Estimated</p>
            </div>
            <a href={flight.bookingLinks[0]?.url || '#'} target="_blank" rel="noopener noreferrer" className="bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-xl transition flex items-center gap-2">
              Book Best Deal ↗
            </a>
          </div>
        </div>
        
        {/* Expand Details */}
        <button onClick={() => setExpanded(!expanded)} className="w-full mt-4 pt-4 border-t border-border text-sm text-muted hover:text-foreground flex items-center justify-center gap-2">
          {expanded ? '▲ Hide details' : '▼ View details & more options'}
        </button>
        
        {expanded && (
          <div className="mt-4 space-y-4">
            <div className="bg-secondary/50 rounded-xl p-4">
              <p className="font-semibold mb-2">🏆 Score: {flight.score}/100</p>
              <p className="text-sm text-muted">{flight.scoreReasons.join(' • ')}</p>
            </div>
            <div>
              <p className="font-semibold mb-2">Book on:</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {flight.bookingLinks.map((link, i) => (
                  <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" className="bg-secondary hover:bg-secondary/80 rounded-xl px-4 py-3 text-sm font-medium text-center transition">
                    {link.provider} ↗
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ResultsContent() {
  const searchParams = useSearchParams();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [sorted, setSorted] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<SortOption>('best');
  
  const origin = searchParams.get('origin') || '';
  const destination = searchParams.get('destination') || '';
  const departDate = searchParams.get('departDate') || '';
  const returnDate = searchParams.get('returnDate') || undefined;
  const passengers = parseInt(searchParams.get('passengers') || '1');
  const cabinClass = searchParams.get('cabinClass') || 'economy';
  const checkedBags = parseInt(searchParams.get('checkedBags') || '1');
  
  // Airport names for display
  const _originAirport = getAirportByCode(origin);
  const _destAirport = getAirportByCode(destination);
  void _originAirport; void _destAirport; // Suppress unused warnings
  
  useEffect(() => {
    if (!origin || !destination || !departDate) return;
    const timer = setTimeout(() => {
      const results = generateFlights({ origin, destination, departDate, returnDate, passengers, cabinClass, checkedBags });
      setFlights(results);
      setSorted(results);
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, [origin, destination, departDate, returnDate, passengers, cabinClass, checkedBags]);
  
  useEffect(() => {
    if (flights.length > 0) setSorted(sortFlights(flights, sortBy));
  }, [sortBy, flights]);
  
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-muted hover:text-foreground">← Back</Link>
            <div className="flex items-center gap-2">
              <span className="font-bold">{origin}</span>
              <span className="text-muted">→</span>
              <span className="font-bold">{destination}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm text-muted">
            <span>📅 {formatDateDisplay(departDate)}{returnDate && ` - ${formatDateDisplay(returnDate)}`}</span>
            <span>👤 {passengers}</span>
            <Link href="/" className="bg-secondary px-3 py-1.5 rounded-lg hover:bg-secondary/80">Edit</Link>
          </div>
        </div>
      </header>
      
      <main className="flex-1 max-w-6xl mx-auto px-4 py-6 w-full">
        {loading ? (
          <div className="text-center py-20">
            <div className="text-4xl mb-4 animate-bounce">✈️</div>
            <p className="text-lg font-medium">Finding the best flights...</p>
            <p className="text-muted">Searching across multiple providers</p>
          </div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl mb-4">No flights found</p>
            <Link href="/" className="bg-primary text-white px-6 py-3 rounded-xl">New Search</Link>
          </div>
        ) : (
          <>
            {/* Notice */}
            <div className="bg-secondary/50 rounded-xl p-4 mb-6 text-sm text-muted">
              ℹ️ <strong>Note:</strong> Prices are estimates. Click &quot;Book Best Deal&quot; to see real-time prices. Final prices may vary.
            </div>
            
            {/* Sort */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <p><strong>{sorted.length}</strong> flights found</p>
              <div className="flex gap-2">
                {(['best', 'price', 'duration', 'stops'] as SortOption[]).map((opt) => (
                  <button key={opt} onClick={() => setSortBy(opt)} className={`px-3 py-2 rounded-lg text-sm font-medium transition ${sortBy === opt ? 'bg-primary text-white' : 'bg-secondary text-muted hover:text-foreground'}`}>
                    {opt === 'best' ? '🏆 Best' : opt === 'price' ? '💰 Price' : opt === 'duration' ? '⏱ Fastest' : '✈️ Stops'}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Flights */}
            <div className="space-y-4">
              {sorted.map((flight, i) => (
                <FlightCard key={flight.id} flight={flight} isBest={i === 0 && sortBy === 'best'} />
              ))}
            </div>
            
            {/* Compare Links */}
            <div className="mt-8 bg-card rounded-2xl border border-border p-6">
              <h3 className="font-semibold mb-4">Compare on other sites:</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { name: 'Google Flights', url: `https://www.google.com/travel/flights?q=Flights+${origin}+to+${destination}+on+${departDate}` },
                  { name: 'Skyscanner', url: `https://www.skyscanner.com/transport/flights/${origin.toLowerCase()}/${destination.toLowerCase()}/${departDate.replace(/-/g, '').slice(2)}/` },
                  { name: 'Kayak', url: `https://www.kayak.com/flights/${origin}-${destination}/${departDate}` },
                  { name: 'Momondo', url: `https://www.momondo.com/flight-search/${origin}-${destination}/${departDate}` },
                ].map((site) => (
                  <a key={site.name} href={site.url} target="_blank" rel="noopener noreferrer" className="bg-secondary hover:bg-secondary/80 rounded-xl px-4 py-3 text-sm font-medium text-center transition">
                    {site.name} ↗
                  </a>
                ))}
              </div>
            </div>
          </>
        )}
      </main>
      
      {/* Footer */}
      <footer className="border-t border-border py-6 text-center text-sm text-muted">
        <p className="text-primary font-semibold mb-2">✨ Thank you for using this. Make sure you don&apos;t miss any motion this year! ✨</p>
        <p>© {new Date().getFullYear()} Lio&apos;s Motion Finder</p>
      </footer>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="text-4xl animate-bounce">✈️</div></div>}>
      <ResultsContent />
    </Suspense>
  );
}
