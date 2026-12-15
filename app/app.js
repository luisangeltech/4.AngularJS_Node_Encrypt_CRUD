'use strict';

angular.module('plunkerApp', ['ngRoute'])
  .config(['$locationProvider', '$routeProvider', function ($locationProvider, $routeProvider) {
    $locationProvider.hashPrefix('!');

    $routeProvider
      .when('/', {
        templateUrl: 'views/list/list.html',
        controller: 'ContactsCtrl'
      })
      .when('/contacts/new', {
        templateUrl: 'views/new.html',
        controller: 'ContactsCtrl'
      })
      .when('/contacts/:id/edit', {
        templateUrl: 'views/edit.html',
        controller: 'ContactsCtrl'
      })
      .otherwise({ redirectTo: '/' });
  }]);
