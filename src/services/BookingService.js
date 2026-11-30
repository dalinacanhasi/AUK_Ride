export class BookingService {
  constructor(rideRepository, bookingRepository, notificationSender) {
    this.rideRepository = rideRepository;
    this.bookingRepository = bookingRepository;
    this.notificationSender = notificationSender;
  }

  bookSeat(rideId, passenger) {
    const ride = this.rideRepository.findById(rideId);
    if (!ride) return { error: 'Ride not found.' };

    const booking = ride.book(passenger);
    if (!booking) return { error: 'This ride cannot be booked.' };

    this.bookingRepository.save(booking);
    this.rideRepository.save(ride);
    this.notificationSender.send(ride.driver, `${passenger.name} booked a seat on your ride to ${ride.destination}.`);
    return booking;
  }

  cancelBooking(bookingId) {
    const booking = this.bookingRepository.findById(bookingId);
    if (!booking) return { error: 'Booking not found.' };

    const ride = this.rideRepository.findById(booking.ride.id);
    if (!ride || !ride.cancelBooking(bookingId)) {
      return { error: 'This booking cannot be cancelled.' };
    }

    const cancelledBooking = ride.bookings.find(rideBooking => rideBooking.id === bookingId);
    this.bookingRepository.save(cancelledBooking);
    this.rideRepository.save(ride);
    return cancelledBooking;
  }
}
