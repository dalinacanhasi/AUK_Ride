// src/notifications/NotificationSender.js

// ADAPTER PATTERN, the Target.
//
// This is OUR interface for telling a user something. Our services
// (BookingService, RideService) only ever call send(user, message) on a
// NotificationSender. They never know whether it goes out by email, by SMS,
// or through which company.
//
// JavaScript has no `interface` keyword, so this is an abstract base class:
// every real sender must override send().
export class NotificationSender {
  send(user, message) {
    throw new Error('override me');
  }
}
