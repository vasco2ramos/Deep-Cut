/** @type {import('next').NextConfig} */
export default {
  // The solo game is gone; old links and bookmarks land on the home page.
  redirects: async () => ["/daily", "/trip"].map((source) => ({ source, destination: "/", permanent: false })),
  // The pictures only change together with a deploy.
  headers: async () => [{ source: "/:file*.webp", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] }],
};
