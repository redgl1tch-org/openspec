{ provide: <%= className %>, useFactory: (<%= repositoryCamel %>s: <%= repositoryClass %>) => new <%= className %>(<%= repositoryCamel %>s), deps: [<%= repositoryClass %>] }
