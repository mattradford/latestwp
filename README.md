# The latest version of WordPress

A Netlify edge function (`netlify/edge-functions/renderPage`) gets the latest
stable version of WordPress from https://api.wordpress.org and writes it into
`index.html` before the page is sent, so the page is static HTML with no
client-side fetch. The rendered page is cached on Netlify's CDN for 5 minutes.

The version is also available as JSON at `/api` and as plain text at
`/api?text=plain`.

It is available at https://latestwp.netlify.app.
