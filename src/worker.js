export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.jpprieto.com") {
      url.hostname = "jpprieto.com";
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
