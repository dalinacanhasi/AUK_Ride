export class RideController {
  constructor(rideService, renderer, createRideBuilder) {
    this.rideService = rideService;
    this.renderer = renderer;
    this.createRideBuilder = createRideBuilder;
  }

  postRide(driver, { origin, destination, departureTime, seats, price, stops, recurring }) {
    const builder = this.createRideBuilder(driver)
      .from(origin)
      .to(destination)
      .departingAt(departureTime)
      .seats(seats)
      .price(price);

    for (const stop of stops) builder.withStop(stop);
    if (recurring) builder.recurring();

    const result = this.rideService.postRide(builder);
    this.renderer.showMessage(result.ride ? 'Ride posted.' : result.errors.join(' '), !result.ride);
    return result;
  }

  search({ origin, destination, date }) {
    const rides = this.rideService.search(origin, destination, date);
    this.renderer.showRides(rides.map(ride => ({
      id: ride.id,
      label: ride.label(),
      driverName: ride.driver.name,
      departureTime: ride.departureTime,
      pricePerSeat: ride.pricePerSeat,
      availableSeats: ride.availableSeats()
    })));
  }

  cancelRide(rideId) {
    const result = this.rideService.cancelRide(rideId);
    this.renderer.showMessage(result.error ?? 'Ride cancelled.', Boolean(result.error));
    return result;
  }
}
