import { cp, mkdir, readdir, writeFile } from 'node:fs/promises';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH;
if (!/^\/[a-z0-9-]+$/.test(basePath ?? '')) {
  throw new Error('Set NEXT_PUBLIC_BASE_PATH to the Pages subdirectory before building.');
}

// Keep existing direct links to images working alongside the relocated site.
await cp('public', 'build', { recursive: true });
await cp('out', `build${basePath}`, { recursive: true });
await cp('out/404.html', 'build/404.html');

// Keep the independent static site outside Next's public/ and /profile/.
// Copy only the cover, its icon and the encrypted, content-addressed files.
const parts = await readdir('love/b', { withFileTypes: true });
if (!parts.length || parts.some(p => !p.isFile() || !/^[a-f0-9]{64}\.bin$/.test(p.name))) {
  throw new Error('Unexpected or missing /love/ assets');
}
await mkdir('build/love/b', { recursive: true });
for (const name of ['index.html', 'favicon.svg', ...parts.map(p => 'b/' + p.name)]) {
  await cp('love/' + name, 'build/love/' + name);
}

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
