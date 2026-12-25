{ provide: <%= className %>, useFactory: (<%= repositoryCamel %>s: <%= repositoryClass %>) => new <%= className %>(<%= repositoryCamel %>s), inject: [<%= repositoryClass %>] }
