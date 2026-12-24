{ path: '<%= page %>', loadComponent: () => import('./pages/<%= page %>/<%= page %>.page').then(m => m.<%= pageClass %>)<% if (moduleName) { %>, providers: [provide<%= moduleSymbol %>()]<% } %> }
