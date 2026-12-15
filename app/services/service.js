'use strict';

angular.module('plunkerApp')
  .factory('ContactsService', ['$q', 'listContacts', function ($q, listContacts) {
    var items = angular.copy(listContacts);

    function nextId() {
      return items.reduce(function (maximum, item) {
        return Math.max(maximum, item._id || 0);
      }, 0) + 1;
    }

    return {
      encrypt: function (value) {
        return $q.when(window.ContactCrypto.encrypt(value));
      },
      decrypt: function (value) {
        return $q.when(window.ContactCrypto.decrypt(value));
      },
      getListItems: function () {
        return items;
      },
      getById: function (id) {
        return items.find(function (item) {
          return item._id === id;
        });
      },
      create: function (contact) {
        var item = angular.copy(contact);

        return this.encrypt(item.password).then(function (encryptedPassword) {
          item._id = nextId();
          item.password = encryptedPassword;
          items.push(item);
          return item;
        });
      },
      update: function (contact) {
        var index = items.findIndex(function (item) {
          return item._id === contact._id;
        });

        if (index === -1) {
          return $q.reject(new Error('No se encontró el contacto.'));
        }

        var item = angular.copy(contact);
        item.password = items[index].password;
        items[index] = item;
        return $q.when(item);
      },
      delete: function (id) {
        var index = items.findIndex(function (item) {
          return item._id === id;
        });

        if (index === -1) {
          return false;
        }

        return items.splice(index, 1)[0];
      }
    };
  }]);
