/**
 * VDNET Technologies — Cloudflare Workers Entry Point
 * --------------------------------------------------------------------------
 * Routes /api/contact directly to the existing contact handler while letting
 * Cloudflare Static Assets serve ./public (including _headers, _redirects,
 * and 404.html) straight from the global edge CDN.
 */
import { onRequestPost, onRequest as onContactFallback } from "../functions/api/contact.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact" || url.pathname === "/api/contact/") {
      const context = {
        request,
        env,
        ctx,
        params: {},
        data: {},
        next: () => env.ASSETS.fetch(request)
      };
      if (request.method === "POST") {
        return onRequestPost(context);
      }
      return onContactFallback(context);
    }

    return env.ASSETS.fetch(request);
  }
};
