export class AppRenderer {
  constructor(document) {
    this.document = document;
    this.postForm = document.getElementById('post-ride');
    this.searchForm = document.getElementById('search-rides');
    this.results = document.getElementById('ride-results');
    this.sortSelect = document.getElementById('sort-order');
    this.message = document.getElementById('message');
  }

  onPostRide(handler) {
    this.postForm.addEventListener('submit', event => {
      event.preventDefault();
      const fields = new FormData(this.postForm);
      const result = handler({
        origin: fields.get('origin').trim(),
        destination: fields.get('destination').trim(),
        departureTime: fields.get('departureTime'),
        seats: Number(fields.get('seats')),
        price: Number(fields.get('price')),
        stops: fields.get('stops').split(',').map(stop => stop.trim()).filter(Boolean),
        recurring: fields.has('recurring')
      });
      if (result.ride) this.postForm.reset();
    });
  }

  onSearch(handler) {
    this.searchForm.addEventListener('submit', event => {
      event.preventDefault();
      handler(this.searchCriteria());
    });
  }

  searchCriteria() {
    const fields = new FormData(this.searchForm);
    return {
      origin: fields.get('origin').trim(),
      destination: fields.get('destination').trim(),
      date: fields.get('date')
    };
  }

  // The sort orders come from the strategies themselves, so this method
  // never names one. Adding an order changes no code here.
  fillSortOrders(strategies) {
    this.sortSelect.replaceChildren();
    strategies.forEach((strategy, index) => {
      const option = this.document.createElement('option');
      option.value = String(index);
      option.textContent = strategy.label();
      this.sortSelect.append(option);
    });
  }

  onSortChange(handler) {
    this.sortSelect.addEventListener('change', () => {
      handler(Number(this.sortSelect.value));
    });
  }

  onBookSeat(handler) {
    this.results.addEventListener('click', event => {
      const button = event.target.closest('button[data-ride-id]');
      if (button) handler(button.dataset.rideId);
    });
  }

  showRides(rides) {
    this.results.replaceChildren();
    if (rides.length === 0) {
      const empty = this.document.createElement('li');
      empty.textContent = 'No rides match your search.';
      this.results.append(empty);
      return;
    }

    for (const ride of rides) {
      const item = this.document.createElement('li');
      const details = this.document.createElement('div');
      const title = this.document.createElement('strong');
      title.textContent = ride.label;
      const summary = this.document.createElement('p');
      const departure = new Date(ride.departureTime).toLocaleString();
      const price = ride.pricePerSeat.toLocaleString(undefined, { style: 'currency', currency: 'EUR' });
      const seats = ride.availableSeats === 1 ? '1 seat left' : `${ride.availableSeats} seats left`;
      summary.textContent = `${ride.driverName} · ${departure} · ${price} per seat · ${seats}`;
      details.append(title, summary);

      const button = this.document.createElement('button');
      button.type = 'button';
      button.dataset.rideId = ride.id;
      button.textContent = 'Book';
      button.setAttribute('aria-label', `Book a seat from the ride ${ride.label}`);
      item.append(details, button);
      this.results.append(item);
    }
  }

  showMessage(message, isError = false) {
    this.message.textContent = message;
    this.message.classList.toggle('error', isError);
  }
}
