// tests/RideSortStrategy.test.js — the Strategy pattern
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { User } from '../src/domain/User.js';
import { RideBuilder } from '../src/domain/RideBuilder.js';
import { RideService } from '../src/services/RideService.js';
import { NotificationSender } from '../src/notifications/NotificationSender.js';
import { InMemoryRepositoryFactory } from '../src/storage/RepositoryFactory.js';
import {
  SortByDepartureTime,
  SortByPrice,
  SortByAvailableSeats
} from '../src/services/RideSortStrategy.js';

class SilentSender extends NotificationSender {
  send() {}
}

const driver = new User('d1', 'Arta', 'arta@auk.org', '+38344111111');

// Three rides whose three orderings are all different, so a passing test
// cannot be a coincidence of the data.
function serviceWithRides() {
  const factory = new InMemoryRepositoryFactory();
  const service = new RideService(factory.createRideRepository(), new SilentSender());
  const add = (time, price, seats) => service.postRide(
    new RideBuilder(driver).from('Prizren').to('AUK campus')
      .departingAt(`2026-12-05T${time}`).seats(seats).price(price)
  ).ride;
  add('09:00', 5, 4);
  add('07:00', 9, 2);
  add('08:00', 2, 6);
  return service;
}

const departures = service =>
  service.search('Prizren', 'AUK campus', '2026-12-05').map(ride => ride.departureTime.slice(11));

test('the default order is the next ride to leave', () => {
  assert.deepEqual(departures(serviceWithRides()), ['07:00', '08:00', '09:00']);
});

test('SortByPrice puts the cheapest ride first', () => {
  const service = serviceWithRides();
  service.setSortStrategy(new SortByPrice());
  assert.deepEqual(departures(service), ['08:00', '09:00', '07:00']);
});

test('SortByAvailableSeats puts the roomiest ride first', () => {
  const service = serviceWithRides();
  service.setSortStrategy(new SortByAvailableSeats());
  assert.deepEqual(departures(service), ['08:00', '09:00', '07:00']);
});

test('the strategy can be swapped back, and each one names itself', () => {
  const service = serviceWithRides();
  service.setSortStrategy(new SortByPrice());
  service.setSortStrategy(new SortByDepartureTime());
  assert.deepEqual(departures(service), ['07:00', '08:00', '09:00']);
  assert.equal(new SortByPrice().label(), 'Cheapest first');
});
