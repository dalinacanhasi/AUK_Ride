// src/storage/RepositoryFactory.js
import { InMemoryRideRepository } from './InMemoryRideRepository.js';
import { InMemoryBookingRepository } from './InMemoryBookingRepository.js';

// FACTORY METHOD PATTERN.
//
// Design Risk 3 from Part 1: the storage technology will change during the
// project. If each service created its own storage with `new`, every switch
// would mean editing every service.
//
// The Creator. It declares one factory method per repository and leaves the
// choice of concrete class to its subclasses, so adding a new kind of storage
// means adding a subclass, not editing this class or any service.
export class RepositoryFactory {
  createRideRepository() {
    throw new Error('override me');
  }

  createBookingRepository() {
    throw new Error('override me');
  }
}

// A ConcreteCreator. It is the only class that knows the in-memory
// repositories exist, and it creates both, so rides and bookings
// always live in the same kind of storage.
export class InMemoryRepositoryFactory extends RepositoryFactory {
  createRideRepository() {
    return new InMemoryRideRepository();
  }

  createBookingRepository() {
    return new InMemoryBookingRepository();
  }
}
