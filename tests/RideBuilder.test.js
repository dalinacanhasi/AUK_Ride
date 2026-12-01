// tests/RideBuilder.test.js — the Builder pattern
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { User } from '../src/domain/User.js';
import { RideBuilder } from '../src/domain/RideBuilder.js';

const driver = new User('d1', 'Arta', 'arta@auk.org', '+38344111111');

test('builds a ride from the required steps only', () => {
  const { ride, errors } = new RideBuilder(driver)
    .from('Prizren').to('AUK campus').departingAt('2026-12-05T08:00').seats(2).build();

  assert.equal(errors, undefined);
  assert.equal(ride.origin, 'Prizren');
  assert.equal(ride.availableSeats(), 2);
  assert.equal(ride.status, 'OPEN');
  assert.deepEqual(ride.stops, []);          // optional steps default sensibly
});

test('optional steps are applied only when called', () => {
  const { ride } = new RideBuilder(driver)
    .from('Peja').to('AUK campus').departingAt('2026-12-06T09:00').seats(3)
    .price(2).withStop('Klinë').withStop('Gjakovë').recurring().build();

  assert.deepEqual(ride.stops, ['Klinë', 'Gjakovë']);
  assert.equal(ride.recurringWeekly, true);
  assert.equal(ride.pricePerSeat, 2);
});

test('reports every missing detail at once, and builds nothing', () => {
  const { ride, errors } = new RideBuilder(driver).from('Prizren').build();

  assert.equal(ride, undefined);
  assert.ok(errors.length >= 3, 'all problems are returned together, not one at a time');
});

test('refuses a ride that starts and ends in the same place', () => {
  const { errors } = new RideBuilder(driver)
    .from('AUK campus').to('AUK campus').departingAt('2026-12-05T08:00').seats(1).build();

  assert.ok(errors.some(message => message.includes('different')));
});
