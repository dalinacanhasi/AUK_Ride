// src/services/RideSortStrategy.js

// STRATEGY PATTERN.
//
// Search results have to come back in some order, and which order is a
// question of policy, not of searching. Without this, RideService.search()
// would grow an if-chain over a sort-by string, and every new order would
// edit a method that already works.
//
// Each order is its own class. RideService holds one of them and asks it to
// sort; it never learns which orders exist.
export class RideSortStrategy {
  // Sorts in place and returns the same list, so callers can chain.
  sort(rides) {
    throw new Error('override me');
  }

  // Shown in the sort control. Each ConcreteStrategy names itself, so adding
  // an order does not mean editing a list of labels somewhere else.
  label() {
    throw new Error('override me');
  }
}

// The default: the next ride to leave comes first.
export class SortByDepartureTime extends RideSortStrategy {
  sort(rides) {
    return rides.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
  }
  label() {
    return 'Leaving soonest';
  }
}

// Cheapest first. Ties keep the earlier departure, so the order is stable
// and predictable rather than arbitrary.
export class SortByPrice extends RideSortStrategy {
  sort(rides) {
    return rides.sort((a, b) =>
      a.pricePerSeat - b.pricePerSeat ||
      a.departureTime.localeCompare(b.departureTime));
  }
  label() {
    return 'Cheapest first';
  }
}

// Most room first, for a group travelling together.
export class SortByAvailableSeats extends RideSortStrategy {
  sort(rides) {
    return rides.sort((a, b) =>
      b.availableSeats() - a.availableSeats() ||
      a.departureTime.localeCompare(b.departureTime));
  }
  label() {
    return 'Most seats free';
  }
}
