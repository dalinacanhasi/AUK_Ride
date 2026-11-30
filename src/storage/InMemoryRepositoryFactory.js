import { RepositoryFactory } from './RepositoryFactory.js';

class InMemoryRepository {
  #records = new Map();

  save(record) {
    this.#records.set(record.id, record);
  }

  findById(id) {
    return this.#records.get(id);
  }

  findAll() {
    return [...this.#records.values()];
  }
}

export class InMemoryRepositoryFactory extends RepositoryFactory {
  createRideRepository() {
    return new InMemoryRepository();
  }

  createBookingRepository() {
    return new InMemoryRepository();
  }
}
