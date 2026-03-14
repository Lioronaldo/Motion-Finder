import { Flight, SearchParams, FlightSegment } from './types';
import { getAirlineByCode } from './airports';
import { generateBookingLinks, generateAirlineLink } from './utils';

const ROUTE_DATA: Record<string, { airlines: string[]; duration: number; hasNonstop: boolean; hubs: string[] }> = {
  'AMS-GRU': { airlines: ['KL', 'AF', 'TP', 'IB', 'AZ', 'LH', 'BA', 'LA'], duration: 720, hasNonstop: true, hubs: ['LIS', 'MAD', 'CDG', 'FRA', 'FCO', 'LHR'] },
  'AMS-JFK': { airlines: ['KL', 'DL', 'UA', 'VS', 'AF'], duration: 480, hasNonstop: true, hubs: ['CDG', 'LHR'] },
  'DEFAULT': { airlines: ['KL', 'AF', 'LH', 'BA', 'EK', 'TK', 'QR'], duration: 600, hasNonstop: false, hubs: ['AMS', 'CDG', 'FRA', 'LHR', 'DXB', 'IST', 'DOH'] },
};

function getRouteData(origin: string, dest: string) {
  return ROUTE_DATA[`${origin}-${dest}`] || ROUTE_DATA[`${dest}-${origin}`] || ROUTE_DATA.DEFAULT;
}

function randomTime(baseHour: number): string {
  const hour = Math.min(23, baseHour + Math.floor(Math.random() * 3));
  const min = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55][Math.floor(Math.random() * 12)];
  return `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
}

function addMinutes(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = h * 60 + m + minutes;
  const newH = Math.floor(total / 60) % 24;
  const newM = total % 60;
  return `${newH.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`;
}

function calculateScore(flight: Flight): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0;
  if (flight.outbound.stops === 0) { score += 30; reasons.push('Direct flight'); }
  else if (flight.outbound.stops === 1) { score += 20; reasons.push('1 convenient stop'); }
  else { score += 10; }
  const durationScore = Math.min(25, Math.round(600 / flight.outbound.totalDuration * 25));
  score += durationScore;
  if (durationScore >= 20) reasons.push('Fast travel time');
  const depHour = parseInt(flight.outbound.segments[0].departure.time.split(':')[0]);
  if (depHour >= 8 && depHour <= 10) { score += 15; reasons.push('Ideal departure'); }
  else if (depHour >= 6 && depHour <= 12) { score += 12; }
  else { score += 8; }
  let layoverScore = 15;
  for (const l of flight.outbound.layovers) {
    if (l.duration < 60 || l.duration > 240) layoverScore -= 4;
  }
  score += Math.max(0, layoverScore);
  if (flight.baggage.checked) { score += 15; reasons.push('Bags included'); }
  else { score += 8; }
  return { score: Math.min(100, score), reasons };
}

export function generateFlights(params: SearchParams): Flight[] {
  const { origin, destination, departDate, returnDate, passengers, cabinClass } = params;
  const route = getRouteData(origin, destination);
  const flights: Flight[] = [];
  
  if (route.hasNonstop) {
    for (let i = 0; i < 3; i++) {
      const airline = route.airlines[i % route.airlines.length];
      const info = getAirlineByCode(airline);
      const duration = route.duration + Math.floor(Math.random() * 30) - 15;
      const depTime = randomTime(6 + i * 4);
      const arrTime = addMinutes(depTime, duration);
      const price = Math.floor(300 + Math.random() * 500);
      const hasBag = ['KL', 'AF', 'LH', 'TP', 'BA'].includes(airline) || cabinClass !== 'economy';
      
      const seg: FlightSegment = { departure: { airport: origin, time: depTime }, arrival: { airport: destination, time: arrTime }, duration, airline: info?.name || airline, flightNumber: `${airline}${1000 + Math.floor(Math.random() * 9000)}` };
      let inbound;
      if (returnDate) {
        const rd = randomTime(10 + i * 3);
        inbound = { segments: [{ departure: { airport: destination, time: rd }, arrival: { airport: origin, time: addMinutes(rd, duration + 30) }, duration: duration + 30, airline: info?.name || airline, flightNumber: `${airline}${1000 + Math.floor(Math.random() * 9000)}` }], totalDuration: duration + 30, stops: 0, layovers: [] };
      }
      
      const flight: Flight = { id: `d-${i}-${airline}`, outbound: { segments: [seg], totalDuration: duration, stops: 0, layovers: [] }, inbound, airlines: [airline], price: { amount: price, isEstimate: true }, baggage: { carryOn: true, checked: hasBag, checkedPrice: hasBag ? undefined : 45 }, score: 0, scoreReasons: [], bookingLinks: [] };
      const { score, reasons } = calculateScore(flight);
      flight.score = score; flight.scoreReasons = reasons;
      const links = generateBookingLinks({ origin, destination, departDate, returnDate, passengers, cabinClass });
      const direct = generateAirlineLink(airline, { origin, destination, departDate, returnDate, passengers });
      flight.bookingLinks = direct ? [{ provider: info?.name || airline, url: direct, isPrimary: true }, ...links] : links;
      flights.push(flight);
    }
  }
  
  for (const hub of route.hubs.slice(0, 4)) {
    const airline = route.airlines[Math.floor(Math.random() * route.airlines.length)];
    const info = getAirlineByCode(airline);
    const l1 = Math.floor(route.duration * 0.3) + Math.floor(Math.random() * 60);
    const lay = 90 + Math.floor(Math.random() * 120);
    const l2 = Math.floor(route.duration * 0.7) + Math.floor(Math.random() * 60);
    const total = l1 + lay + l2;
    const dep = randomTime(6 + Math.floor(Math.random() * 8));
    const hubArr = addMinutes(dep, l1);
    const hubDep = addMinutes(hubArr, lay);
    const arr = addMinutes(hubDep, l2);
    const price = Math.floor(250 + Math.random() * 400);
    const hasBag = ['KL', 'AF', 'LH', 'TP', 'BA'].includes(airline) || cabinClass !== 'economy';
    
    let inbound;
    if (returnDate) {
      const rd = randomTime(10 + Math.floor(Math.random() * 6));
      inbound = { segments: [{ departure: { airport: destination, time: rd }, arrival: { airport: hub, time: addMinutes(rd, l2) }, duration: l2, airline: info?.name || airline, flightNumber: `${airline}${1000 + Math.floor(Math.random() * 9000)}` }, { departure: { airport: hub, time: addMinutes(addMinutes(rd, l2), lay) }, arrival: { airport: origin, time: addMinutes(addMinutes(addMinutes(rd, l2), lay), l1) }, duration: l1, airline: info?.name || airline, flightNumber: `${airline}${1000 + Math.floor(Math.random() * 9000)}` }], totalDuration: total, stops: 1, layovers: [{ airport: hub, duration: lay }] };
    }
    
    const flight: Flight = { id: `s-${hub}-${airline}`, outbound: { segments: [{ departure: { airport: origin, time: dep }, arrival: { airport: hub, time: hubArr }, duration: l1, airline: info?.name || airline, flightNumber: `${airline}${1000 + Math.floor(Math.random() * 9000)}` }, { departure: { airport: hub, time: hubDep }, arrival: { airport: destination, time: arr }, duration: l2, airline: info?.name || airline, flightNumber: `${airline}${1000 + Math.floor(Math.random() * 9000)}` }], totalDuration: total, stops: 1, layovers: [{ airport: hub, duration: lay }] }, inbound, airlines: [airline], price: { amount: price, isEstimate: true }, baggage: { carryOn: true, checked: hasBag, checkedPrice: hasBag ? undefined : 40 }, score: 0, scoreReasons: [], bookingLinks: [] };
    const { score, reasons } = calculateScore(flight);
    flight.score = score; flight.scoreReasons = reasons;
    const links = generateBookingLinks({ origin, destination, departDate, returnDate, passengers, cabinClass });
    const direct = generateAirlineLink(airline, { origin, destination, departDate, returnDate, passengers });
    flight.bookingLinks = direct ? [{ provider: info?.name || airline, url: direct, isPrimary: true }, ...links] : links;
    flights.push(flight);
  }
  
  return flights.sort((a, b) => b.score - a.score);
}

export function sortFlights(flights: Flight[], by: 'best' | 'price' | 'duration' | 'stops'): Flight[] {
  const sorted = [...flights];
  switch (by) {
    case 'best': return sorted.sort((a, b) => b.score - a.score);
    case 'price': return sorted.sort((a, b) => a.price.amount - b.price.amount);
    case 'duration': return sorted.sort((a, b) => a.outbound.totalDuration - b.outbound.totalDuration);
    case 'stops': return sorted.sort((a, b) => a.outbound.stops - b.outbound.stops);
  }
}
