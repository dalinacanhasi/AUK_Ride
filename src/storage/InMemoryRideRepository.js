// src/storage/InMemoryRideRepository.js
import { RideRepository } from './RideRepository.js';

// A ConcreteProduct: the storage we use today, while the project has no
// database. Everything is lost on page reload, which is fine for a demo.
export class InMemoryRideRepository extends RideRepository {
  constructor() {
    super();
    // A Map keyed by id makes findById a direct lookup, and saving a ride
    // that is already stored simply replaces it instead of adding a copy.
    this.rides = new Map();
  }

  save(ride) {
    this.rides.set(ride.id, ride);
  }

  findById(id) {
    return this.rides.get(id) ?? null;
  }

  // A new array, so a caller that filters or sorts the result
  // cannot change what is stored.
  findAll() {
    return [...this.rides.values()];
  }
}
