import { cp, mkdir, writeFile } from 'node:fs/promises';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH;
if (!/^\/[a-z0-9-]+$/.test(basePath ?? '')) {
  throw new Error('Set NEXT_PUBLIC_BASE_PATH to the Pages subdirectory before building.');
}

// Keep existing direct links to images working alongside the relocated site.
await cp('public', 'build', { recursive: true });
await cp('out', `build${basePath}`, { recursive: true });
await cp('out/404.html', 'build/404.html');

for (const route of ['/', '/cv/', '/publications/']) {
  const target = basePath + route;
  await mkdir(`build${route}`, { recursive: true });
  await writeFile(`build${route}index.html`, `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Page moved</title>
  <link rel="canonical" href="${target}">
  <script>location.replace("${target}" + location.search + location.hash)</script>
  <meta http-equiv="refresh" content="0; url=${target}">
</head>
<body><a href="${target}">Continue to ${target}</a></body>
</html>
`);
}
