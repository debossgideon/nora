---
job: nora-publish-check
schedule: every 2 hours
writes: reports/posts/queue.md
---
# Nora publishing check

Schedule finished reels that are approved and hosted, and report what's blocked. No workarounds.

Each run:
1. Read `{{NORA_HOME}}/reports/posts/queue.json`. Each entry: `{ project, captions, hosted, order, approved, firstSlot }`.
   Only entries with `"approved": true` may be scheduled: the owner approves the schedule in a session.
2. For each approved entry, run
   `node {{NORA_HOME}}/publish/build-posts.mjs <captions> <hosted> <order> <firstSlot> {{NORA_HOME}}/nora.config.json`
   (it only includes reels whose media is hosted and verified).
3. Metricool `getScheduledPosts` (Africa/Lagos) for the date range; drop any post already scheduled
   (same date, time and text). Schedule one remaining post first with `createScheduledPost`; if
   Metricool accepts it, schedule the rest. If Metricool rejects a file as too large, note it: the
   fix is `publish/make-social.mjs`, which the owner runs.
4. Verify with `getScheduledPosts` that every planned slot exists with no error.
5. Update `{{NORA_HOME}}/reports/posts/queue.md`: scheduled, skipped (and why), blocked (what the owner
   must do, e.g. "log in to GitHub", "approve the schedule").
Never upload to Google Drive, change sharing, or use a browser from this job.
