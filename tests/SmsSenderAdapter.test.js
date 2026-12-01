// tests/SmsSenderAdapter.test.js — the Adapter and Composite patterns
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { User } from '../src/domain/User.js';
import { SmsSenderAdapter } from '../src/notifications/SmsSenderAdapter.js';
import { NotificationGroup } from '../src/notifications/NotificationGroup.js';
import { NotificationSender } from '../src/notifications/NotificationSender.js';

// A fake standing in for the vendor's library, recording how it was called.
class FakeSmsClient {
  constructor(accepts = true) {
    this.calls = [];
    this.accepts = accepts;
  }
  sendText(phoneNumber, body) {
    this.calls.push({ phoneNumber, body });
    return this.accepts;
  }
}

const withPhone = new User('u1', 'Lir', 'lir@auk.org', '+38344222222');
const noPhone   = new User('u2', 'Nita', 'nita@auk.org', null);

test('translates our send(user, message) into the vendor sendText(phone, body)', () => {
  const client = new FakeSmsClient();
  new SmsSenderAdapter(client).send(withPhone, 'Your ride was cancelled.');

  assert.equal(client.calls.length, 1);
  assert.equal(client.calls[0].phoneNumber, '+38344222222');
  assert.match(client.calls[0].body, /cancelled/);
});

test('a user with no phone number gets no SMS and no error', () => {
  const client = new FakeSmsClient();
  new SmsSenderAdapter(client).send(noPhone, 'Anything');

  assert.equal(client.calls.length, 0);
});

test('a message the provider refuses does not throw', () => {
  const client = new FakeSmsClient(false);
  assert.doesNotThrow(() => new SmsSenderAdapter(client).send(withPhone, 'Anything'));
});

test('the Composite passes one call on to every member', () => {
  const calls = [];
  class Recorder extends NotificationSender {
    constructor(name) { super(); this.name = name; }
    send(user, message) { calls.push(`${this.name}:${message}`); }
  }

  new NotificationGroup().add(new Recorder('email')).add(new Recorder('sms'))
    .send(withPhone, 'hello');

  assert.deepEqual(calls, ['email:hello', 'sms:hello']);
});
