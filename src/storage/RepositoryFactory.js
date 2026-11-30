export class RepositoryFactory {
  createRideRepository() {
    throw new Error('A repository factory must implement createRideRepository().');
  }

  createBookingRepository() {
    throw new Error('A repository factory must implement createBookingRepository().');
  }
}
