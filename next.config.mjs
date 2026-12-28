export default {
  async headers() {
    return [{
      source: "/menu-v2.webp",
      headers: [{key: "Cache-Control", value: "public, max-age=31536000, immutable"}]
    }];
  }
};
