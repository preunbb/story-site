# Story reader opens

Caption opens use separate keys `c:YYYY-MM-DD:slug` in the same namespace. The browser posts `{captionSlug}` for full-size gallery opens and slide changes. Thumbnail impressions and warning reveals are excluded. Keep slugs stable when changing artwork.

Sign into Cloudflare. Open Web Analytics for site traffic or Workers KV → story-site-views for daily story counts.

Each KV key uses `v:YYYY-MM-DD:storyId` (UTC). The value counts reader opens. Match IDs against data/stories.js. Repeated opens count again. Concurrent writes and free-tier limits can cause undercounts. The origin check limits browser submissions but scripted requests can spoof it.

The live Worker uses src/counter.js and the VIEWS binding. To update it, deploy that source in the Cloudflare dashboard or fill in the private namespace ID locally and run `npx wrangler deploy` here with an authorized account. GitHub Pages publishes the browser code separately.

The previous src/index.js implementation with a secret-protected JSON export is retained for reference. The deployed version has no public read endpoint.

Other page visits send `{page}` and use `p:YYYY-MM-DD:page`. The public tab tracker suppresses duplicate hash changes. Standalone pages set data-page on the analytics script. Run `node --test counter.test.mjs` to check the tracker and Worker locally.
