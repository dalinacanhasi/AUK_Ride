// src/storage/RepositoryFactory.js
import { InMemoryRideRepository } from './InMemoryRideRepository.js';
import { InMemoryBookingRepository } from './InMemoryBookingRepository.js';
import { LocalStorageRideRepository } from './LocalStorageRideRepository.js';
import { LocalStorageBookingRepository } from './LocalStorageBookingRepository.js';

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

// The second ConcreteCreator: the same two products, kept in the browser's
// localStorage instead of in memory, so the rides survive a reload.
//
// Both repositories must share one ride store, so the factory creates it once
// and hands it to both. Keeping that decision here is the point of the
// pattern: no service, and no other file, knows which storage is in use.
export class LocalStorageRepositoryFactory extends RepositoryFactory {
  constructor(storage) {
    super();
    this.rideRepository = new LocalStorageRideRepository(storage);
  }

  createRideRepository() {
    return this.rideRepository;
  }

  createBookingRepository() {
    return new LocalStorageBookingRepository(this.rideRepository);
  }
}
