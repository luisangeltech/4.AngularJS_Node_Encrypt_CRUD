'use strict';

(function (root) {
  var cryptoApi = root.crypto;
  var encoder = new root.TextEncoder();
  var decoder = new root.TextDecoder();
  var keyPromise = cryptoApi.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  function toBase64(bytes) {
    var binary = '';
    bytes.forEach(function (byte) {
      binary += String.fromCharCode(byte);
    });
    return root.btoa(binary);
  }

  function fromBase64(value) {
    return Uint8Array.from(root.atob(value), function (character) {
      return character.charCodeAt(0);
    });
  }

  root.ContactCrypto = {
    encrypt: function (value) {
      var iv = cryptoApi.getRandomValues(new Uint8Array(12));

      return keyPromise.then(function (key) {
        return cryptoApi.subtle.encrypt(
          { name: 'AES-GCM', iv: iv },
          key,
          encoder.encode(String(value))
        ).then(function (ciphertext) {
          return JSON.stringify({
            version: 1,
            algorithm: 'AES-GCM',
            iv: toBase64(iv),
            ciphertext: toBase64(new Uint8Array(ciphertext))
          });
        });
      });
    },
    decrypt: function (serialized) {
      var payload;

      try {
        payload = JSON.parse(serialized);
      } catch (error) {
        return Promise.reject(new Error('El texto cifrado no es válido.'));
      }

      if (!payload || payload.version !== 1 || payload.algorithm !== 'AES-GCM'
        || !payload.iv || !payload.ciphertext) {
        return Promise.reject(new Error('El formato de cifrado no es compatible.'));
      }

      return keyPromise.then(function (key) {
        return cryptoApi.subtle.decrypt(
          { name: 'AES-GCM', iv: fromBase64(payload.iv) },
          key,
          fromBase64(payload.ciphertext)
        ).then(function (plaintext) {
          return decoder.decode(plaintext);
        });
      });
    }
  };
})(window);
