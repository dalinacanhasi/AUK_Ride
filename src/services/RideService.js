import { SortByDepartureTime } from './RideSortStrategy.js';

export class RideService {
  // The Context of the Strategy pattern: it holds one sort order and asks
  // it to sort. The default is injected like everything else, so a caller
  // or a test can start from a different one.
  constructor(rideRepository, notificationSender, sortStrategy = new SortByDepartureTime()) {
    this.rideRepository = rideRepository;
    this.notificationSender = notificationSender;
    this.sortStrategy = sortStrategy;
  }

  setSortStrategy(sortStrategy) {
    this.sortStrategy = sortStrategy;
  }

  postRide(builder) {
    const result = builder.build();
    if (result.ride) this.rideRepository.save(result.ride);
    return result;
  }

  search(origin, destination, date) {
    const matches = this.rideRepository.findAll()
      .filter(ride => ride.matches(origin, destination, date));
    // RideService decides WHAT matches; the strategy decides the ORDER.
    return this.sortStrategy.sort(matches);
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
