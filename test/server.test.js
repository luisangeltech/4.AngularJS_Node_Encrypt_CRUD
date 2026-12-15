const assert = require('node:assert/strict');
const test = require('node:test');
const app = require('../server');

let server;
let baseUrl;

test.before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test('sirve la aplicación con cabeceras de seguridad y dependencias locales', async () => {
  const response = await fetch(baseUrl);
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /ng-csp="no-unsafe-eval"/);
  assert.match(html, /\/vendor\/angular\/angular\.js/);
  assert.match(html, /\/vendor\/bootstrap\/bootstrap\.min\.css/);
  assert.match(response.headers.get('content-security-policy'), /default-src 'self'/);
  assert.equal(response.headers.get('x-powered-by'), null);
});

test('sirve AngularJS, ngRoute, Bootstrap y los recursos de la aplicación', async () => {
  const resources = [
    '/vendor/angular/angular.js',
    '/vendor/angular/angular-route.js',
    '/vendor/bootstrap/bootstrap.min.css',
    '/assets/js/crypto.js',
    '/views/list/list.html'
  ];

  for (const resource of resources) {
    const response = await fetch(new URL(resource, baseUrl));
    assert.equal(response.status, 200, `${resource} debería estar disponible`);
  }
});

test('el servidor no expone archivos inexistentes', async () => {
  const response = await fetch(new URL('/missing.js', baseUrl));

  assert.equal(response.status, 404);
});
