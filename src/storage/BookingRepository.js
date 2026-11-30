// src/storage/BookingRepository.js

// The second abstract Product. Bookings get their own repository so that
// BookingService can find and cancel one booking by its id without loading
// and searching through every ride.
export class BookingRepository {
  save(booking) {
    throw new Error('override me');
  }

  // Returns the booking with this id, or null when there is none.
  findById(id) {
    throw new Error('override me');
  }

  findAll() {
    throw new Error('override me');
  }
}
