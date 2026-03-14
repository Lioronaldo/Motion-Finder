export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
}

export interface Airline {
  code: string;
  name: string;
}

export interface FlightSegment {
  departure: { airport: string; time: string };
  arrival: { airport: string; time: string };
  duration: number;
  airline: string;
  flightNumber: string;
}

export interface Flight {
  id: string;
  outbound: {
    segments: FlightSegment[];
    totalDuration: number;
    stops: number;
    layovers: { airport: string; duration: number }[];
  };
  inbound?: {
    segments: FlightSegment[];
    totalDuration: number;
    stops: number;
    layovers: { airport: string; duration: number }[];
  };
  airlines: string[];
  price: { amount: number; isEstimate: boolean };
  baggage: {
    carryOn: boolean;
    checked: boolean;
    checkedPrice?: number;
  };
  score: number;
  scoreReasons: string[];
  bookingLinks: BookingLink[];
}

export interface BookingLink {
  provider: string;
  url: string;
  isPrimary?: boolean;
}

export interface SearchParams {
  origin: string;
  destination: string;
  departDate: string;
  returnDate?: string;
  passengers: number;
  cabinClass: string;
  checkedBags: number;
}

export type SortOption = 'best' | 'price' | 'duration' | 'stops';
