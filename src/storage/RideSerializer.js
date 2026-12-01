// src/storage/RideSerializer.js
import { Ride } from '../domain/Ride.js';
import { Booking } from '../domain/Booking.js';
import { User } from '../domain/User.js';

// Turning a Ride into text and back is a STORAGE concern, not a domain one,
// so it lives here and Ride.js and Booking.js stay untouched.
//
// Why it is needed: a Booking holds its Ride and a Ride holds its Bookings,
// so JSON.stringify(ride) would hit that circle and throw. On the way out we
// drop the booking -> ride link; on the way back in we restore it.

function userToPlain(user) {
  return user ? { id: user.id, name: user.name, aukEmail: user.aukEmail, phone: user.phone } : null;
}

function userFromPlain(data) {
  return data ? new User(data.id, data.name, data.aukEmail, data.phone) : null;
}

export function rideToPlain(ride) {
  return {
    id: ride.id,
    driver: userToPlain(ride.driver),
    origin: ride.origin,
    destination: ride.destination,
    departureTime: ride.departureTime,
    totalSeats: ride.totalSeats,
    pricePerSeat: ride.pricePerSeat,
    stops: [...ride.stops],
    recurringWeekly: ride.recurringWeekly,
    status: ride.status,
    // No `ride` field here: that is the circle we are breaking.
    bookings: ride.bookings.map(booking => ({
      id: booking.id,
      passenger: userToPlain(booking.passenger),
      status: booking.status
    }))
  };
}

export function rideFromPlain(data) {
  // Ride's constructor reads its fields off whatever object it is given, so a
  // plain object with the same field names rebuilds it without RideBuilder.
  const ride = new Ride({
    driver: userFromPlain(data.driver),
    origin: data.origin,
    destination: data.destination,
    departureTime: data.departureTime,
    totalSeats: data.totalSeats,
    pricePerSeat: data.pricePerSeat,
    stops: [...data.stops],
    recurringWeekly: data.recurringWeekly
  });

  // The constructor assigns a fresh id and status; restore the stored ones.
  ride.id = data.id;
  ride.status = data.status;

  ride.bookings = data.bookings.map(bookingData => {
    const booking = new Booking(bookingData.id, ride, userFromPlain(bookingData.passenger));
    booking.status = bookingData.status;   // a cancelled booking stays cancelled
    return booking;
  });

  return ride;
}
