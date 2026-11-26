// src/notifications/ExternalSmsClient.js

// ADAPTER PATTERN, the Adaptee.
//
// THIRD-PARTY CODE: this class stands in for the SMS provider's own library.
// We may USE it, but we must NOT CHANGE it. Its method name and parameters
// belong to the vendor, not to us:
//
//   ours:   send(user, message)
//   theirs: sendText(phoneNumber, body)  -> returns true or false
//
// That mismatch is exactly why SmsSenderAdapter exists.
// We have no paid SMS account, so this stand-in writes to the console.
export class ExternalSmsClient {
  // Returns true if the provider accepted the message, false if not.
  sendText(phoneNumber, body) {
    if (!phoneNumber) return false;
    console.info(`[sms to ${phoneNumber}] ${body}`);
    return true;
  }
}
