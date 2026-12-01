import { User } from './domain/User.js';
import { RideBuilder } from './domain/RideBuilder.js';
import { LocalStorageRepositoryFactory } from './storage/RepositoryFactory.js';
import { EmailSender } from './notifications/EmailSender.js';
import { SmsSenderAdapter } from './notifications/SmsSenderAdapter.js';
import { ExternalSmsClient } from './notifications/ExternalSmsClient.js';
import { NotificationGroup } from './notifications/NotificationGroup.js';
import { RideService } from './services/RideService.js';
import {
  SortByDepartureTime,
  SortByPrice,
  SortByAvailableSeats
} from './services/RideSortStrategy.js';
import { BookingService } from './services/BookingService.js';
import { RideController } from './controllers/RideController.js';
import { BookingController } from './controllers/BookingController.js';
import { AppRenderer } from './ui/AppRenderer.js';

// The one line that chooses the storage. Swap in InMemoryRepositoryFactory
// and the app still runs; nothing else in the project changes.
const repositoryFactory = new LocalStorageRepositoryFactory(window.localStorage);
const rideRepository = repositoryFactory.createRideRepository();
const bookingRepository = repositoryFactory.createBookingRepository();
// Composite: one sender from the services' point of view, two channels in fact.
const notificationSender = new NotificationGroup()
  .add(new EmailSender())
  .add(new SmsSenderAdapter(new ExternalSmsClient()));
// The only place that decides which sort orders exist. Adding one here is
// the whole change: RideService, the controller and the renderer are closed
// to it.
const sortStrategies = [
  new SortByDepartureTime(),
  new SortByPrice(),
  new SortByAvailableSeats()
];
const rideService = new RideService(rideRepository, notificationSender, sortStrategies[0]);
const bookingService = new BookingService(rideRepository, bookingRepository, notificationSender);
const renderer = new AppRenderer(document);
const createRideBuilder = driver => new RideBuilder(driver);
const rideController = new RideController(rideService, renderer, createRideBuilder);
const bookingController = new BookingController(bookingService, renderer);

const arta = new User('arta', 'Arta', 'arta@example.com', '+38344000001');
const lir = new User('lir', 'Lir', 'lir@example.com', '+38344000002');
const bora = new User('bora', 'Bora', 'bora@example.com', '+38344000003');

function upcomingDeparture(daysAhead, time) {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  // Keep the local calendar date used by both form inputs and Ride.matches().
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T${time}`;
}

// Seed demo rides only on a first visit. With persistent storage an
// unguarded seed would add the same rides again on every reload.
if (rideRepository.findAll().length === 0) {
  rideService.postRide(createRideBuilder(arta)
    .from('Prizren').to('AUK campus').departingAt(upcomingDeparture(1, '08:00'))
    .seats(2).price(3).withStop('Suharekë'));
  rideService.postRide(createRideBuilder(lir)
    .from('Peja').to('AUK campus').departingAt(upcomingDeparture(2, '08:30'))
    .seats(1).price(4).recurring());
}

const refreshSearch = () => rideController.search(renderer.searchCriteria());

renderer.fillSortOrders(sortStrategies);
renderer.onSortChange(index => {
  rideService.setSortStrategy(sortStrategies[index]);
  refreshSearch();
});
renderer.onPostRide(details => {
  const result = rideController.postRide(arta, details);
  if (result.ride) refreshSearch();
  return result;
});
renderer.onSearch(criteria => {
  renderer.showMessage('');
  rideController.search(criteria);
});
renderer.onBookSeat(rideId => {
  bookingController.bookSeat(rideId, bora);
  refreshSearch();
});
refreshSearch();
