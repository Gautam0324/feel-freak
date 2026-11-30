import dotenv from 'dotenv';
dotenv.config();

import { OutboxService } from '../backend/services/outbox.service';
import { pool } from '../backend/db/mysql';

const WORKER_ID = `worker_${process.pid}_${Math.random().toString(36).substring(2, 8)}`;
const POLL_INTERVAL_MS = parseInt(process.env.OUTBOX_POLL_INTERVAL_MS || '5000', 10);
const BATCH_SIZE = parseInt(process.env.OUTBOX_BATCH_SIZE || '20', 10);
const LEASE_SECONDS = parseInt(process.env.OUTBOX_LEASE_SECONDS || '90', 10);

let isRunning = true;
let isPolling = false;
let currentPollPromise: Promise<void> | null = null;

async function pollOnce(): Promise<void> {
  if (!isRunning || isPolling) return;
  isPolling = true;

  try {
    const result = await OutboxService.processPendingEvents(BATCH_SIZE, WORKER_ID, LEASE_SECONDS);
    if (result.processed > 0 || result.failed > 0) {
      console.log(`[RewardWorker ${WORKER_ID}] Processed: ${result.processed}, Failed: ${result.failed}`);
    }
  } catch (err: any) {
    console.error(`[RewardWorker ${WORKER_ID}] Iteration error:`, err.message);
  } finally {
    isPolling = false;
  }
}

async function startWorker(): Promise<void> {
  console.log(`[RewardWorker] Starting worker ${WORKER_ID}...`);
  console.log(`[RewardWorker] Poll interval: ${POLL_INTERVAL_MS}ms, Batch size: ${BATCH_SIZE}, Lease: ${LEASE_SECONDS}s`);

  while (isRunning) {
    currentPollPromise = pollOnce();
    await currentPollPromise;
    currentPollPromise = null;

    if (!isRunning) break;
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }

  console.log(`[RewardWorker ${WORKER_ID}] Worker loop stopped.`);
}

let shutdownInitiated = false;

async function handleShutdown(signal: string): Promise<void> {
  if (shutdownInitiated) return;
  shutdownInitiated = true;

  console.log(`\n[RewardWorker ${WORKER_ID}] Received ${signal}. Shutting down gracefully...`);
  isRunning = false;

  // Bounded safety timeout
  const forceExit = setTimeout(() => {
    console.error(`[RewardWorker ${WORKER_ID}] Shutdown timed out after 10s. Forcing exit.`);
    process.exit(1);
  }, 10000);

  try {
    // Await active poll batch if in-flight
    if (currentPollPromise) {
      console.log(`[RewardWorker ${WORKER_ID}] Awaiting active polling operation to finish...`);
      await currentPollPromise;
    }

    await pool.end();
    console.log(`[RewardWorker ${WORKER_ID}] Database pool closed cleanly.`);
    clearTimeout(forceExit);
    process.exit(0);
  } catch (e: any) {
    console.warn(`[RewardWorker ${WORKER_ID}] Error during shutdown:`, e.message);
    clearTimeout(forceExit);
    process.exit(1);
  }
}

process.on('SIGINT', () => handleShutdown('SIGINT'));
process.on('SIGTERM', () => handleShutdown('SIGTERM'));

startWorker().catch((err) => {
  console.error(`[RewardWorker ${WORKER_ID}] Fatal startup failure:`, err);
  process.exit(1);
});
