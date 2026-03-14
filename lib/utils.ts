import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatTime(time: string): string {
  return time;
}

export function formatPrice(amount: number, currency = 'EUR'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Generate deep links to all major booking sites
export function generateBookingLinks(params: {
  origin: string;
  destination: string;
  departDate: string;
  returnDate?: string;
  passengers?: number;
  cabinClass?: string;
}): Array<{ provider: string; url: string; isPrimary?: boolean }> {
  const { origin, destination, departDate, returnDate, passengers = 1 } = params;
  
  // Format dates for different providers
  const depYYYYMMDD = departDate;
  const retYYYYMMDD = returnDate || '';
  const depYYMMDD = departDate.replace(/-/g, '').slice(2);
  const retYYMMDD = returnDate ? returnDate.replace(/-/g, '').slice(2) : '';
  
  const links = [
    {
      provider: 'Google Flights',
      url: `https://www.google.com/travel/flights?q=Flights+from+${origin}+to+${destination}+on+${depYYYYMMDD}${returnDate ? `+through+${retYYYYMMDD}` : ''}&curr=EUR`,
      isPrimary: true,
    },
    {
      provider: 'Skyscanner',
      url: `https://www.skyscanner.com/transport/flights/${origin.toLowerCase()}/${destination.toLowerCase()}/${depYYMMDD}/${returnDate ? retYYMMDD + '/' : ''}?adultsv2=${passengers}&cabinclass=economy`,
    },
    {
      provider: 'Kayak',
      url: `https://www.kayak.com/flights/${origin}-${destination}/${depYYYYMMDD}${returnDate ? '/' + retYYYYMMDD : ''}/${passengers}adults?sort=bestflight_a`,
    },
    {
      provider: 'Momondo',
      url: `https://www.momondo.com/flight-search/${origin}-${destination}/${depYYYYMMDD}${returnDate ? '/' + retYYYYMMDD : ''}/${passengers}adults`,
    },
    {
      provider: 'Kiwi.com',
      url: `https://www.kiwi.com/en/search/tiles/${origin.toLowerCase()}-${destination.toLowerCase()}/${depYYYYMMDD}${returnDate ? '/' + retYYYYMMDD : ''}?adults=${passengers}`,
    },
  ];
  
  return links;
}

// Generate airline-specific deep links
export function generateAirlineLink(
  airlineCode: string,
  params: { origin: string; destination: string; departDate: string; returnDate?: string; passengers?: number }
): string | null {
  const { origin, destination, departDate, returnDate, passengers = 1 } = params;
  
  const airlines: Record<string, (p: typeof params) => string> = {
    KL: () => `https://www.klm.nl/search/flights?origins=${origin}&destinations=${destination}&tripType=${returnDate ? 'RT' : 'OW'}&departureDate=${departDate}${returnDate ? `&returnDate=${returnDate}` : ''}&adults=${passengers}`,
    AF: () => `https://www.airfrance.nl/search/offer?origin=${origin}&destination=${destination}&outboundDate=${departDate}${returnDate ? `&inboundDate=${returnDate}` : ''}&adults=${passengers}`,
    LH: () => `https://www.lufthansa.com/nl/en/flight-search?origin=${origin}&destination=${destination}&outbound-date=${departDate}${returnDate ? `&inbound-date=${returnDate}` : ''}&adults=${passengers}`,
    BA: () => `https://www.britishairways.com/travel/book/public/en_nl?origin=${origin}&destination=${destination}&depDate=${departDate}${returnDate ? `&retDate=${returnDate}` : ''}&adults=${passengers}`,
    IB: () => `https://www.iberia.com/nl/en/?origin=${origin}&destination=${destination}&departureDate=${departDate}${returnDate ? `&returnDate=${returnDate}` : ''}&adults=${passengers}`,
    TP: () => `https://www.flytap.com/en-nl/book-trip?origin=${origin}&destination=${destination}&departureDate=${departDate}${returnDate ? `&returnDate=${returnDate}` : ''}&adults=${passengers}`,
    LA: () => `https://www.latam.com/en_nl/flights/?origin=${origin}&destination=${destination}&outbound=${departDate}${returnDate ? `&inbound=${returnDate}` : ''}&adult=${passengers}`,
    EK: () => `https://www.emirates.com/nl/english/book/?origin=${origin}&destination=${destination}&departureDate=${departDate}${returnDate ? `&returnDate=${returnDate}` : ''}&pax=${passengers}`,
    QR: () => `https://www.qatarairways.com/en-nl/book/booking.html?from=${origin}&to=${destination}&departDate=${departDate}${returnDate ? `&returnDate=${returnDate}` : ''}&adult=${passengers}`,
    TK: () => `https://www.turkishairlines.com/en-nl/flights/?origin=${origin}&destination=${destination}&departureDate=${departDate}${returnDate ? `&returnDate=${returnDate}` : ''}&adult=${passengers}`,
    SQ: () => `https://www.singaporeair.com/en_UK/plan-and-book/your-booking/?from=${origin}&to=${destination}&cabinClass=Y&adults=${passengers}&departDate=${departDate}${returnDate ? `&returnDate=${returnDate}` : ''}`,
    UA: () => `https://www.united.com/en/us/fsr/choose-flights?f=${origin}&t=${destination}&d=${departDate}${returnDate ? `&r=${returnDate}` : ''}&px=${passengers}`,
    AA: () => `https://www.aa.com/booking/find-flights?origin=${origin}&destination=${destination}&departDate=${departDate}${returnDate ? `&returnDate=${returnDate}` : ''}&adult=${passengers}`,
    DL: () => `https://www.delta.com/flight-search/book-a-flight?departureDate=${departDate}&originCity=${origin}&destinationCity=${destination}${returnDate ? `&returnDate=${returnDate}` : ''}&paxCount=${passengers}`,
  };
  
  const generator = airlines[airlineCode];
  return generator ? generator(params) : null;
}

// Format date for display
export function formatDateDisplay(dateStr: string): string {
  try {
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  } catch {
    return dateStr;
  }
}
