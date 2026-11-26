// src/notifications/SmsSenderAdapter.js
import { NotificationSender } from './NotificationSender.js';

// ADAPTER PATTERN, the Adapter.
//
// Design Risk 2: the SMS provider's method, sendText(phoneNumber, body), does
// not match our interface, send(user, message). If our services called the
// provider directly, our booking logic would be tied to one vendor.
//
// This class sits in between. To our services it looks like any other
// NotificationSender. Inside, it translates our call into the vendor's call.
// If we change SMS provider, we write a new adapter; no service changes.
export class SmsSenderAdapter extends NotificationSender {
  // The vendor client is passed in (dependency injection), so this class
  // never creates it and a test can pass in a fake one.
  constructor(client) {
    super();
    this.client = client;            // the adaptee
  }

  send(user, message) {
    // Our User may have no phone number (it is optional at registration).
    // Then there is nobody to text, so we skip SMS; email still goes out.
    if (!user.phone) return;

    // The translation: a User becomes a phone number, and the vendor's
    // true/false answer is turned into a warning instead of a crash.
    const accepted = this.client.sendText(user.phone, message);
    if (!accepted) {
      console.warn(`SMS to ${user.name} was not accepted by the provider.`);
    }
  }
}
