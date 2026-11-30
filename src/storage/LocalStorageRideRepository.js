// src/storage/LocalStorageRideRepository.js
import { RideRepository } from './RideRepository.js';
import { rideToPlain, rideFromPlain } from './RideSerializer.js';

// A ConcreteProduct that survives a page reload. Same three methods as the
// in-memory one, so no service can tell which is behind the abstraction.
const KEY = 'auk-ride:rides';

export class LocalStorageRideRepository extends RideRepository {
  // The Web Storage object is injected, so a test can pass a fake one.
  constructor(storage) {
    super();
    this.storage = storage;
  }

  readAll() {
    const raw = this.storage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  }

  writeAll(plainRides) {
    this.storage.setItem(KEY, JSON.stringify(plainRides));
  }

  save(ride) {
    const stored = this.readAll();
    const plain = rideToPlain(ride);
    const index = stored.findIndex(entry => entry.id === ride.id);
    if (index === -1) {
      stored.push(plain);          // new ride
    } else {
      stored[index] = plain;       // replace, never duplicate
    }
    this.writeAll(stored);
  }

  findById(id) {
    const entry = this.readAll().find(stored => stored.id === id);
    return entry ? rideFromPlain(entry) : null;
  }

  findAll() {
    return this.readAll().map(rideFromPlain);
  }
}
