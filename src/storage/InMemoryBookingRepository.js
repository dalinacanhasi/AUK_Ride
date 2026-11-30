// src/storage/InMemoryBookingRepository.js
import { BookingRepository } from './BookingRepository.js';

// A ConcreteProduct for bookings, built the same way as InMemoryRideRepository
// so both halves of the storage family behave alike.
export class InMemoryBookingRepository extends BookingRepository {
  constructor() {
    super();
    // Keyed by id: a cancelled booking is saved again under the same id,
    // so it replaces the confirmed one rather than appearing twice.
    this.bookings = new Map();
  }

  save(booking) {
    this.bookings.set(booking.id, booking);
  }

  findById(id) {
    return this.bookings.get(id) ?? null;
  }

  findAll() {
    return [...this.bookings.values()];
  }
}
