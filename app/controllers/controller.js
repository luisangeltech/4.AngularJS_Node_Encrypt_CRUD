'use strict';

angular.module('plunkerApp')
  .controller('ContactsCtrl', [
    '$scope', '$location', '$routeParams', '$timeout', 'ContactsService',
    function ($scope, $location, $routeParams, $timeout, ContactsService) {
      $scope.alerts = [];
      $scope.currentPage = 1;
      $scope.numPerPage = 3;
      $scope.maxSize = 5;
      $scope.contact = {};

      $scope.reset = function () {
        $scope.contact = {};
      };

      $scope.addAlert = function (type, message) {
        var alert = { type: type, msg: message };
        $scope.alerts.push(alert);
        $timeout(function () {
          var index = $scope.alerts.indexOf(alert);
          if (index !== -1) {
            $scope.alerts.splice(index, 1);
          }
        }, 4000);
      };

      $scope.refresh = function () {
        var query = ($scope.search || '').trim().toLowerCase();
        var contacts = ContactsService.getListItems();
        var filtered = query ? contacts.filter(function (contact) {
          return contact.name.toLowerCase().includes(query);
        }) : contacts;

        $scope.totalItems = filtered.length;
        $scope.pageCount = Math.max(1, Math.ceil(filtered.length / $scope.numPerPage));
        $scope.currentPage = Math.min(Math.max(1, $scope.currentPage), $scope.pageCount);
        var start = ($scope.currentPage - 1) * $scope.numPerPage;
        $scope.filteredData = filtered.slice(start, start + $scope.numPerPage);
      };

      $scope.$watchGroup(['search', 'currentPage'], $scope.refresh);

      $scope.previousPage = function () {
        $scope.currentPage = Math.max(1, $scope.currentPage - 1);
      };

      $scope.nextPage = function () {
        $scope.currentPage = Math.min($scope.pageCount, $scope.currentPage + 1);
      };

      $scope.create = function (contact) {
        return ContactsService.create(contact);
      };

      $scope.update = function (contact) {
        return ContactsService.update(contact);
      };

      $scope.save = function (contact) {
        var saveOperation = typeof contact._id === 'number'
          ? $scope.update(contact)
          : $scope.create(contact);

        saveOperation.then(function () {
          $location.path('/');
        }).catch(function () {
          $scope.addAlert('danger', 'No fue posible guardar el contacto.');
        });
      };

      $scope.edit = function () {
        var id = Number($routeParams.id);
        var contact = ContactsService.getById(id);

        if (!contact) {
          $scope.addAlert('warning', 'No se encontró el contacto solicitado.');
          $location.path('/');
          return;
        }

        $scope.contact = angular.copy(contact);
      };

      $scope.delete = function (id) {
        if (!window.confirm('¿Quieres eliminar este contacto?')) {
          return false;
        }

        var contact = ContactsService.delete(id);
        if (!contact) {
          $scope.addAlert('danger', 'No fue posible eliminar el contacto.');
          return false;
        }

        $scope.addAlert('success', 'Se eliminó el contacto ' + contact.name + '.');
        $scope.refresh();
        return true;
      };

      $scope.reset();
      if (typeof $routeParams.id !== 'undefined') {
        $scope.edit();
      }
    }
  ]);
