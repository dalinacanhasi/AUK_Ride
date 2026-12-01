// tests/services.test.js — the services, run once per storage backend.
//
// The same five scenarios run against both ConcreteCreators. That the
// services behave identically either way is the evidence for Factory Method
// and Dependency Inversion: they never learn which storage they were given.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { User } from '../src/domain/User.js';
import { RideBuilder } from '../src/domain/RideBuilder.js';
import { NotificationSender } from '../src/notifications/NotificationSender.js';
import { RideService } from '../src/services/RideService.js';
import { BookingService } from '../src/services/BookingService.js';
import {
  InMemoryRepositoryFactory,
  LocalStorageRepositoryFactory
} from '../src/storage/RepositoryFactory.js';

// Records messages instead of sending them. Injected, so no test touches
// email, SMS or the console.
class FakeSender extends NotificationSender {
  constructor() { super(); this.messages = []; }
  send(user, message) { this.messages.push({ to: user.name, message }); }
}

// Stands in for window.localStorage, which Node does not have.
function fakeWebStorage() {
  const store = {};
  return {
    getItem: key => (key in store ? store[key] : null),
    setItem: (key, value) => { store[key] = String(value); }
  };
}

const driver    = new User('d1', 'Arta', 'arta@auk.org', '+38344111111');
const passenger = new User('p1', 'Lir', 'lir@auk.org', '+38344222222');

function newApp(factory) {
  const rideRepository = factory.createRideRepository();
  const bookingRepository = factory.createBookingRepository();
  const sender = new FakeSender();
  return {
    rideRepository,
    sender,
    rideService: new RideService(rideRepository, sender),
    bookingService: new BookingService(rideRepository, bookingRepository, sender)
  };
}

function aRide(app, seats = 1) {
  return app.rideService.postRide(
    new RideBuilder(driver).from('Prizren').to('AUK campus')
      .departingAt('2026-12-05T08:00').seats(seats).price(3)
  ).ride;
}

const backends = [
  ['InMemoryRepositoryFactory', () => new InMemoryRepositoryFactory()],
  ['LocalStorageRepositoryFactory', () => new LocalStorageRepositoryFactory(fakeWebStorage())]
];

for (const [name, makeFactory] of backends) {
  describe(name, () => {

    test('a posted ride is stored and can be found again', () => {
      const app = newApp(makeFactory());
      const ride = aRide(app);
      assert.equal(app.rideRepository.findById(ride.id).origin, 'Prizren');
    });

    test('search matches on route and date, and ignores other routes', () => {
      const app = newApp(makeFactory());
      aRide(app);
      assert.equal(app.rideService.search('Prizren', 'AUK campus', '2026-12-05').length, 1);
      assert.equal(app.rideService.search('Peja', 'AUK campus', '2026-12-05').length, 0);
    });

    test('booking the last seat fills the ride and notifies the driver', () => {
      const app = newApp(makeFactory());
      const ride = aRide(app, 1);

      const booking = app.bookingService.bookSeat(ride.id, passenger);

      assert.ok(booking.id, 'a booking is returned');
      assert.equal(app.rideRepository.findById(ride.id).status, 'FULL');
      assert.equal(app.sender.messages.length, 1);
      assert.equal(app.sender.messages[0].to, 'Arta');
    });

    test('a full ride refuses further bookings', () => {
      const app = newApp(makeFactory());
      const ride = aRide(app, 1);
      app.bookingService.bookSeat(ride.id, passenger);

      const second = app.bookingService.bookSeat(ride.id, new User('p2', 'Bora', 'b@auk.org', '+3'));
      assert.ok(second.error, 'the second passenger is turned away');
    });

    test('cancelling a ride notifies every active passenger', () => {
      const app = newApp(makeFactory());
      const ride = aRide(app, 2);
      app.bookingService.bookSeat(ride.id, passenger);
      app.sender.messages.length = 0;          // ignore the booking notification

      app.rideService.cancelRide(ride.id);

      assert.equal(app.rideRepository.findById(ride.id).status, 'CANCELLED');
      assert.equal(app.sender.messages.length, 1);
      assert.equal(app.sender.messages[0].to, 'Lir');
    });

  });
}
