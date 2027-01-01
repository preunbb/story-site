/**
 * Optional story and caption analytics (see workers/story-views/README.md).
 *
 * Reader opens send { storyId }. Full-size caption views send { captionSlug }.
 */
window.DATA_ANALYTICS = {
  ingestUrl: window.location.origin === "https://preunbb.github.io"
    ? "https://story-site-story-views.boozlejam.workers.dev/v1/hit"
    : "",
};
