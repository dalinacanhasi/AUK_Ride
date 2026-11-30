// src/storage/RideRepository.js

// The abstract Product of our Factory Method. Services are written against
// this class only, so they keep working whatever storage sits behind it
// (Dependency Inversion: they depend on this abstraction, not on a Map or a database).
export class RideRepository {
  save(ride) {
    throw new Error('override me');
  }

  // Returns the ride with this id, or null when there is none.
  findById(id) {
    throw new Error('override me');
  }

  findAll() {
    throw new Error('override me');
  }
}
