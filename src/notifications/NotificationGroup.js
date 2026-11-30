// src/notifications/NotificationGroup.js
import { NotificationSender } from './NotificationSender.js';

// COMPOSITE PATTERN.
//
// A group of senders that is itself a NotificationSender. Our services hold
// one sender and call send() once; the group passes that same call on to
// every member.
//
// This is why adding SMS alongside email changed no service: BookingService
// and RideService still receive one NotificationSender and still make one
// call. Only main.js knows that there is now more than one channel.
export class NotificationGroup extends NotificationSender {
  constructor() {
    super();
    this.members = [];
  }

  // Returns `this` so the senders can be chained in main.js.
  add(sender) {
    this.members.push(sender);
    return this;
  }

  send(user, message) {
    for (const member of this.members) {
      member.send(user, message);
    }
  }
}
