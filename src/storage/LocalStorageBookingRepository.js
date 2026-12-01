// src/storage/LocalStorageBookingRepository.js
import { BookingRepository } from './BookingRepository.js';

// A booking is stored inside its ride, so this repository keeps no store of
// its own: it reads and writes through the ride repository. That matches the
// composition in our class diagram, where a booking cannot outlive its ride,
// and it removes the risk of the two stores disagreeing.
export class LocalStorageBookingRepository extends BookingRepository {
  constructor(rideRepository) {
    super();
    this.rideRepository = rideRepository;
  }

  // Saving a booking means saving the ride that owns it.
  save(booking) {
    this.rideRepository.save(booking.ride);
  }

  findById(id) {
    for (const ride of this.rideRepository.findAll()) {
      const booking = ride.bookings.find(stored => stored.id === id);
      if (booking) return booking;
    }
    return null;
  }

  findAll() {
    return this.rideRepository.findAll().flatMap(ride => ride.bookings);
  }
}
