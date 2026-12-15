const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const contactsSource = fs.readFileSync(
  path.resolve(__dirname, '../app/config/contacts.js'),
  'utf8'
);
const serviceSource = fs.readFileSync(
  path.resolve(__dirname, '../app/services/service.js'),
  'utf8'
);

function createContactsService() {
  const registrations = { values: {}, factories: {} };
  const module = {
    value(name, value) {
      registrations.values[name] = value;
      return this;
    },
    factory(name, definition) {
      registrations.factories[name] = definition;
      return this;
    }
  };
  const angular = {
    module: () => module,
    copy: (value) => structuredClone(value)
  };
  const window = {
    ContactCrypto: {
      encrypt: (value) => Promise.resolve(`encrypted:${value}`),
      decrypt: (value) => Promise.resolve(value.replace(/^encrypted:/, ''))
    }
  };
  const context = { angular, window, Promise, Math, Error, Array, String, Number };
  vm.runInNewContext(contactsSource, context);
  vm.runInNewContext(serviceSource, context);

  return registrations.factories.ContactsService[1]({
    when: (value) => Promise.resolve(value),
    reject: (error) => Promise.reject(error)
  }, registrations.values.listContacts);
}

test('crea contactos con identificadores estables y contraseña cifrada', async () => {
  const service = createContactsService();
  const item = await service.create({
    name: 'Ada Lovelace',
    phone: '5551234567',
    address: 'Londres',
    password: 'secreto'
  });

  assert.equal(item._id, 7);
  assert.equal(item.password, 'encrypted:secreto');
  assert.equal(service.getById(7).name, 'Ada Lovelace');
  assert.equal(await service.decrypt(item.password), 'secreto');
});

test('actualiza los datos conservando el valor cifrado', async () => {
  const service = createContactsService();
  const created = await service.create({ name: 'Ada', password: 'secreto' });
  const updated = await service.update({ _id: created._id, name: 'Ada Lovelace' });

  assert.equal(updated.name, 'Ada Lovelace');
  assert.equal(updated.password, 'encrypted:secreto');
});

test('elimina por identificador y devuelve false si no existe', () => {
  const service = createContactsService();

  assert.equal(service.delete(2)._id, 2);
  assert.equal(service.getById(2), undefined);
  assert.equal(service.delete(99), false);
});
