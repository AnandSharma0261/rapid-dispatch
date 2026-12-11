import type { BookingEvent, EventHandler, MessageQueue } from './types.js';

const MAX_ATTEMPTS = 3;

interface Envelope {
  event: BookingEvent;
  attempts: number;
}

export class InMemoryQueue implements MessageQueue {
  private messages: Envelope[] = [];
  private handler: EventHandler | null = null;
  private draining = false;
  readonly deadLetters: BookingEvent[] = [];

  async publish(event: BookingEvent): Promise<void> {
    this.messages.push({ event, attempts: 0 });
    // async, never inside the request
    setImmediate(() => void this.drain());
  }

  subscribe(handler: EventHandler): void {
    this.handler = handler;
    setImmediate(() => void this.drain());
  }

  get size(): number {
    return this.messages.length;
  }

  private async drain(): Promise<void> {
    if (this.draining || !this.handler) return;
    this.draining = true;
    try {
      let msg: Envelope | undefined;
      while ((msg = this.messages.shift())) {
        try {
          await this.handler(msg.event);
        } catch (err) {
          msg.attempts += 1;
          if (msg.attempts >= MAX_ATTEMPTS) {
            this.deadLetters.push(msg.event);
            console.error(`[queue] dropped ${msg.event.type} after ${MAX_ATTEMPTS} attempts`, err);
          } else {
            this.messages.push(msg);
          }
        }
      }
    } finally {
      this.draining = false;
    }
  }
}
