# WORKER DEPLOYMENT AND HEALTH REPORT

## 1. Decoupled Architecture
Previously, background tasks ran in an ad-hoc interval timer embedded inside the Next.js API route dispatcher (`app/api/[...slug]/route.ts`). This risked duplicate processing across serverless instances and unmanaged thread exhaustion.

### Solution: Dedicated Worker Script
- Worker entry point: `workers/reward-outbox.worker.ts`
- Package script: `npm run worker:rewards`
- Configurable environment options:
  - `OUTBOX_POLL_INTERVAL_MS`: Polling interval in ms (default: 5000)
  - `OUTBOX_BATCH_SIZE`: Events claimed per poll (default: 20)
  - `OUTBOX_LEASE_SECONDS`: Lease duration before auto-recovery (default: 90)

## 2. Graceful Lifecycle & Signal Handling
The worker process registers signal traps for `SIGINT` and `SIGTERM`:
1. Sets `isRunning = false` to cease new batch polling.
2. Allows currently active events to finish delivery.
3. Closes MySQL database pool cleanly.
4. Triggers forced exit after a 10-second safety timeout if pending tasks hang.

## 3. Production Deployment Recommendation (PM2)
In production, run the worker as a managed background process alongside the web app:
```bash
# Start worker with PM2
pm2 start "npm run worker:rewards" --name "feelfreak-reward-worker"

# Monitor health
pm2 logs feelfreak-reward-worker
```
