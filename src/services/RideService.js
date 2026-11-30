export class RideService {
  constructor(rideRepository, notificationSender) {
    this.rideRepository = rideRepository;
    this.notificationSender = notificationSender;
  }

  postRide(builder) {
    const result = builder.build();
    if (result.ride) this.rideRepository.save(result.ride);
    return result;
  }

  search(origin, destination, date) {
    return this.rideRepository.findAll().filter(ride => ride.matches(origin, destination, date));
  }

  cancelRide(rideId) {
    const ride = this.rideRepository.findById(rideId);
    if (!ride) return { error: 'Ride not found.' };

    // Ride.cancel() changes booking statuses, so collect the active passengers first.
    const passengers = ride.bookings
      .filter(booking => booking.isActive())
      .map(booking => booking.passenger);

    ride.cancel();
    this.rideRepository.save(ride);
    for (const passenger of passengers) {
      this.notificationSender.send(passenger, `Your ride from ${ride.origin} to ${ride.destination} was cancelled.`);
    }

    return { ride };
  }
}
