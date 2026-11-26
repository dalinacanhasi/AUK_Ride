// src/notifications/EmailSender.js
import { NotificationSender } from './NotificationSender.js';

// Email already fits our interface: we only need the user's email address
// and the message. So EmailSender implements NotificationSender directly.
// No adapter is needed here.
//
// We do not send real email in this project, so the message is written to
// the browser console instead.
export class EmailSender extends NotificationSender {
  send(user, message) {
    console.info(`[email to ${user.aukEmail}] ${message}`);
  }
}
