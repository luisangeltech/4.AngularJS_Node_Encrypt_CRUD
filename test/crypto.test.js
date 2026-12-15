const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const { webcrypto } = require('node:crypto');
const { TextDecoder, TextEncoder } = require('node:util');

const cryptoSource = fs.readFileSync(
  path.resolve(__dirname, '../app/assets/js/crypto.js'),
  'utf8'
);

function loadCrypto() {
  const window = {
    crypto: webcrypto,
    TextEncoder,
    TextDecoder,
    btoa: (value) => Buffer.from(value, 'binary').toString('base64'),
    atob: (value) => Buffer.from(value, 'base64').toString('binary')
  };

  vm.runInNewContext(cryptoSource, { window, Promise, Uint8Array, JSON, String, Error });
  return window.ContactCrypto;
}

test('cifra y descifra el texto con AES-GCM', async () => {
  const crypto = loadCrypto();
  const encrypted = await crypto.encrypt('contraseña de prueba');

  assert.equal(await crypto.decrypt(encrypted), 'contraseña de prueba');
});

test('usa un IV distinto en cada cifrado y detecta modificaciones', async () => {
  const crypto = loadCrypto();
  const first = JSON.parse(await crypto.encrypt('mismo texto'));
  const second = JSON.parse(await crypto.encrypt('mismo texto'));

  assert.notEqual(first.iv, second.iv);
  first.ciphertext = `${first.ciphertext.slice(0, -4)}AAAA`;
  await assert.rejects(crypto.decrypt(JSON.stringify(first)));
});

test('rechaza texto sin el formato de cifrado esperado', async () => {
  const crypto = loadCrypto();

  await assert.rejects(crypto.decrypt('no es cifrado'), /no es válido/);
  await assert.rejects(crypto.decrypt(JSON.stringify({ version: 2 })), /no es compatible/);
});

test('la clave de sesión nueva no puede descifrar datos de la sesión anterior', async () => {
  const previousSession = loadCrypto();
  const encrypted = await previousSession.encrypt('temporal');
  const nextSession = loadCrypto();

  await assert.rejects(nextSession.decrypt(encrypted));
});
