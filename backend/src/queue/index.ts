import { InMemoryQueue } from './inMemoryQueue.js';
import type { MessageQueue } from './types.js';

// Swap this line for an SqsQueue to move to AWS.
export const queue: MessageQueue = new InMemoryQueue();

export type { BookingEvent, MessageQueue } from './types.js';
