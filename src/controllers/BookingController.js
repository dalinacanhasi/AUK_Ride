export class BookingController {
  constructor(bookingService, renderer) {
    this.bookingService = bookingService;
    this.renderer = renderer;
  }

  bookSeat(rideId, passenger) {
    const result = this.bookingService.bookSeat(rideId, passenger);
    this.renderer.showMessage(result.error ?? 'Seat booked.', Boolean(result.error));
    return result;
  }

  cancelBooking(bookingId) {
    const result = this.bookingService.cancelBooking(bookingId);
    this.renderer.showMessage(result.error ?? 'Booking cancelled.', Boolean(result.error));
    return result;
  }
}
