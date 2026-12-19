---
job: nora-daily-post-check
schedule: every day 21:00 (Lagos)
writes: reports/posts/YYYY-MM-DD.md
---
# Nora daily post check

Check that every post due in the last 24 hours actually published, and report how they did.

1. Metricool (brand "Degxifi Media", blogId from `{{NORA_HOME}}/nora.config.json`, timezone Africa/Lagos):
   `getScheduledPosts` from 24 hours ago to now. For each post and network, record the status.
   Anything not published (error, failed, still pending after its time) is a **problem**.
2. For published posts, pull what analytics Metricool offers (reel views/plays, likes, comments,
   shares, saves, follows; YouTube views; TikTok views). Use `getAnalyticsAvailableMetrics` first,
   then `getAnalyticsDataByMetrics`. Count reels and videos in their own metrics, not "feed posts".
3. Look ahead: `getScheduledPosts` for the next 48 hours. Flag any slot (06:00 or 18:00 Lagos) that is
   empty, and any post whose media URL no longer loads.
4. Write `{{NORA_HOME}}/reports/posts/<today YYYY-MM-DD>.md`:
   - **Problems** first (post, network, error, what to do). Do not retry or reschedule anything
     yourself: posting is public, so the owner approves fixes.
   - **Results** table: reel, network, views, engagement rate, comments, best comment word.
   - **Top performer and worst performer** with one line on why.
   - **Next 48 hours** slots and any gaps.
5. Append a one-line summary to `{{NORA_HOME}}/reports/posts/index.md`.
