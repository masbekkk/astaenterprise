# Deploying the SEO fixes

Run `npm run build` and deploy the complete build directory, including `en/index.html`, `404.html`, and (for Apache) `.htaccess`. This build prepares metadata for both languages; visible content still renders through React.

The canonical English URL is https://berkahemas.web.id/en/. Keep /en as a permanent redirect to /en/ and redirect www to the non-www hostname. Existing query strings must be retained.

For nginx, merge these locations into the existing HTTPS server for berkahemas.web.id, using its existing build document root. Replace any existing catch-all SPA fallback rather than adding duplicate locations:

```nginx
location = / { try_files /index.html =404; }
location = /en { return 301 /en/$is_args$args; }
location = /en/ { try_files /en/index.html =404; }
error_page 404 /404.html;
location = /404.html { internal; }
location / { try_files $uri =404; }
```

In the existing www HTTPS server, use `return 301 https://berkahemas.web.id$request_uri;`. Preserve the existing certificate and port-80 ACME validation configuration. Test with `nginx -t` before reloading. Apache deployments use the bundled `.htaccess`; remove any hosting-panel rule that rewrites unknown paths to index.html.

After deployment, verify / and /en/ return 200; /en and www redirect to the canonical addresses; a made-up path returns HTTP 404 and the not-found page; real assets and robots.txt/sitemap.xml still return 200. Check the canonical and language alternate tags in both raw HTML and the rendered page.

The audit received HTTP 525 from one remote crawler while local HTTP/browser requests and Google's recorded crawl succeeded. Application source cannot establish or repair that regional TLS failure. If it recurs, inspect proxy/origin TLS logs at that request time and check certificate chain, hostname coverage and expiry on every serving origin. Retest from the affected region after the server repair. No certificate or production server settings are changed by this commit.
