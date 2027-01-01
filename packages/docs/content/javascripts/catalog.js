const generators = [
  {"id": "angular-application", "title": "angular-application", "area": "Workspace", "description": "Create an Angular application with typecheck, proxy and Playwright repairs", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Application name"}, {"name": "scope", "type": "string", "enum": null, "required": true, "description": "Business scope tag without the scope: prefix"}, {"name": "port", "type": "number", "enum": null, "required": false, "description": "Serve port"}, {"name": "backendProject", "type": "string", "enum": null, "required": false, "description": "Existing Nest service used by the proxy"}], "outputs": [{"path": "apps/{name}/ (Nx Angular application scaffold)", "when": null}, {"path": "apps/{name}/tsconfig.typecheck.json", "when": null}, {"path": "apps/{name}/proxy.conf.mjs", "when": null}, {"path": "apps/{name}/proxy.e2e.conf.mjs", "when": null}, {"path": "apps/{name}/playwright.config.ts", "when": null}, {"path": "apps/{name}/src/test-setup.ts", "when": null}, {"path": "apps/{name}/project.json (updated)", "when": null}, {"path": "package.json (adds @angular/localize)", "when": null}]},
  {"id": "angular-command", "title": "angular-command", "area": "Angular", "description": "Create an Angular command use case", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Use-case name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Angular module name"}, {"name": "app", "type": "string", "enum": null, "required": true, "description": "Angular application name"}, {"name": "repository", "type": "string", "enum": null, "required": true, "description": "Entity repository name"}], "outputs": [{"path": "apps/{app}/src/app/modules/{module}/application/{name}/{name}.cmd.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/application/{name}/{name}.cmd.spec.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/provide-{module}.ts (updated)", "when": null}]},
  {"id": "angular-environment", "title": "angular-environment", "area": "Angular", "description": "Create Angular environment files with API configuration", "args": [{"name": "app", "type": "string", "enum": null, "required": true, "description": "Angular application name"}, {"name": "apiUrl", "type": "string", "enum": null, "required": false, "description": "Base API URL for development (default: http://localhost:3000)"}], "outputs": [{"path": "apps/{app}/src/environments/environment.ts", "when": null}, {"path": "apps/{app}/src/environments/environment.prod.ts", "when": null}]},
  {"id": "angular-errors", "title": "angular-errors", "area": "Angular", "description": "Create Angular module errors", "args": [{"name": "module", "type": "string", "enum": null, "required": true, "description": "Angular module name"}, {"name": "app", "type": "string", "enum": null, "required": true, "description": "Angular application name"}], "outputs": [{"path": "apps/{app}/src/app/modules/{module}/domain/{module}.errors.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/index.ts (updated)", "when": null}]},
  {"id": "angular-facade", "title": "angular-facade", "area": "Angular", "description": "Create an Angular module facade", "args": [{"name": "module", "type": "string", "enum": null, "required": true, "description": "Angular module name"}, {"name": "app", "type": "string", "enum": null, "required": true, "description": "Angular application name"}], "outputs": [{"path": "apps/{app}/src/app/modules/{module}/infrastructure/state/{module}.facade.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/infrastructure/state/{module}.facade.spec.ts", "when": null}]},
  {"id": "angular-feature", "title": "angular-feature", "area": "Angular", "description": "Create an Angular feature with domain, use case, facade and optional page/API adapter", "args": [{"name": "app", "type": "string", "enum": null, "required": true, "description": "Existing Angular application name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Feature module name"}, {"name": "entity", "type": "string", "enum": null, "required": true, "description": "Domain model name"}, {"name": "repository", "type": "string", "enum": null, "required": false, "description": "Repository name (defaults to entity)"}, {"name": "useCase", "type": "string", "enum": null, "required": true, "description": "Command or query name"}, {"name": "kind", "type": "string", "enum": ["command", "query"], "required": true, "description": "Whether to generate a command or query use case"}, {"name": "page", "type": "string", "enum": null, "required": false, "description": "Optional page name and route"}, {"name": "client", "type": "string", "enum": null, "required": false, "description": "Optional existing API client name"}], "outputs": [{"path": "apps/{app}/src/app/modules/{module}/provide-{module}.ts (if new)", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/index.ts (if new)", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/domain/{module}.errors.ts (if missing)", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/domain/{entity}.model.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/domain/{repository}.repository.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/application/{useCase}/{useCase}.cmd.ts or .qry.ts", "when": null}, {"path": "application spec for the use case", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/infrastructure/state/{module}.facade.ts (if missing)", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/infrastructure/http/{entity}.mapper.ts", "when": "client"}, {"path": "apps/{app}/src/app/modules/{module}/infrastructure/http/{entity}.mapper.spec.ts", "when": "client"}, {"path": "apps/{app}/src/app/modules/{module}/infrastructure/http/{entity}.http-repository.ts", "when": "client"}, {"path": "apps/{app}/src/app/modules/{module}/infrastructure/http/{entity}.http-repository.spec.ts", "when": "client"}, {"path": "apps/{app}/src/app/pages/{page}/{page}.page.ts/html/scss/spec", "when": "page"}, {"path": "apps/{app}/src/app/app.routes.ts (updated)", "when": "page"}]},
  {"id": "angular-http-repository", "title": "angular-http-repository", "area": "Angular", "description": "Create an Angular HTTP repository adapter", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Entity name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Angular module name"}, {"name": "app", "type": "string", "enum": null, "required": true, "description": "Angular application name"}, {"name": "client", "type": "string", "enum": null, "required": true, "description": "API client service name"}], "outputs": [{"path": "apps/{app}/src/app/modules/{module}/infrastructure/http/{name}.http-repository.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/infrastructure/http/{name}.http-repository.spec.ts", "when": null}]},
  {"id": "angular-mapper", "title": "angular-mapper", "area": "Angular", "description": "Create an Angular HTTP mapper", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Entity name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Angular module name"}, {"name": "app", "type": "string", "enum": null, "required": true, "description": "Angular application name"}], "outputs": [{"path": "apps/{app}/src/app/modules/{module}/infrastructure/http/{name}.mapper.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/infrastructure/http/{name}.mapper.spec.ts", "when": null}]},
  {"id": "angular-model", "title": "angular-model", "area": "Angular", "description": "Create an Angular domain model", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Entity name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Angular module name"}, {"name": "app", "type": "string", "enum": null, "required": true, "description": "Angular application name"}], "outputs": [{"path": "apps/{app}/src/app/modules/{module}/domain/{name}.model.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/index.ts (updated)", "when": null}]},
  {"id": "angular-module", "title": "angular-module", "area": "Angular", "description": "Create an Angular feature module shell", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Module name"}, {"name": "app", "type": "string", "enum": null, "required": true, "description": "Angular application name"}], "outputs": [{"path": "apps/{app}/src/app/modules/{module}/provide-{module}.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/index.ts", "when": null}]},
  {"id": "angular-page", "title": "angular-page", "area": "Angular", "description": "Create an Angular page and route", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Page name"}, {"name": "app", "type": "string", "enum": null, "required": true, "description": "Angular application name"}, {"name": "module", "type": "string", "enum": null, "required": false, "description": "Optional Angular module name"}], "outputs": [{"path": "apps/{app}/src/app/pages/{name}/{name}.page.ts", "when": null}, {"path": "apps/{app}/src/app/pages/{name}/{name}.page.spec.ts", "when": null}, {"path": "apps/{app}/src/app/pages/{name}/{name}.page.html", "when": null}, {"path": "apps/{app}/src/app/pages/{name}/{name}.page.scss", "when": null}, {"path": "apps/{app}/src/app/app.routes.ts (updated)", "when": null}]},
  {"id": "angular-query", "title": "angular-query", "area": "Angular", "description": "Create an Angular query use case", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Use-case name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Angular module name"}, {"name": "app", "type": "string", "enum": null, "required": true, "description": "Angular application name"}, {"name": "repository", "type": "string", "enum": null, "required": true, "description": "Entity repository name"}], "outputs": [{"path": "apps/{app}/src/app/modules/{module}/application/{name}/{name}.qry.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/application/{name}/{name}.qry.spec.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/provide-{module}.ts (updated)", "when": null}]},
  {"id": "angular-repository", "title": "angular-repository", "area": "Angular", "description": "Create an Angular domain repository contract", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Entity name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Angular module name"}, {"name": "app", "type": "string", "enum": null, "required": true, "description": "Angular application name"}], "outputs": [{"path": "apps/{app}/src/app/modules/{module}/domain/{name}.repository.ts", "when": null}]},
  {"id": "angular-ui-component", "title": "angular-ui-component", "area": "Angular", "description": "Create an Angular module UI component", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Component name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Angular module name"}, {"name": "app", "type": "string", "enum": null, "required": true, "description": "Angular application name"}], "outputs": [{"path": "apps/{app}/src/app/modules/{module}/infrastructure/ui/{name}/{name}.component.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/infrastructure/ui/{name}/{name}.component.spec.ts", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/infrastructure/ui/{name}/{name}.component.html", "when": null}, {"path": "apps/{app}/src/app/modules/{module}/infrastructure/ui/{name}/{name}.component.scss", "when": null}]},
  {"id": "api-client", "title": "api-client", "area": "Workspace", "description": "Create a generated Angular API client package", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Service name"}], "outputs": [{"path": "packages/frontend/api-clients/{name}/ (generated Angular API client package)", "when": null}]},
  {"id": "design-system", "title": "design-system", "area": "Workspace", "description": "Create the design-system library shell", "args": [], "outputs": [{"path": "packages/frontend/design-system/ (Nx JS library scaffold)", "when": null}, {"path": "packages/frontend/design-system/README.md", "when": null}]},
  {"id": "docs", "title": "docs", "area": "Workspace", "description": "Create the Zensical docs project", "args": [], "outputs": [{"path": "docs/ (Zensical docs project)", "when": null}, {"path": "docs/zensical.toml", "when": null}, {"path": "docs/content/index.md", "when": null}, {"path": "docs/content/workspace/index.md", "when": null}]},
  {"id": "nest-command", "title": "nest-command", "area": "NestJS", "description": "Create a Nest command use case", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Use-case name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Nest module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}, {"name": "repository", "type": "string", "enum": null, "required": true, "description": "Entity repository name"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/application/{name}/{name}.cmd.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/application/{name}/{name}.cmd.spec.ts", "when": null}]},
  {"id": "nest-controller", "title": "nest-controller", "area": "NestJS", "description": "Create a Nest controller and DTOs", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "HTTP operation name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Nest module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}, {"name": "useCase", "type": "string", "enum": null, "required": true, "description": "Command or query name"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/infrastructure/http/{name}/{name}.controller.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/http/{name}/{name}.dto.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/http/{name}/{name}.controller.spec.ts", "when": null}, {"path": "module file (controllers updated)", "when": null}]},
  {"id": "nest-cron-job", "title": "nest-cron-job", "area": "NestJS", "description": "", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Cron job name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}, {"name": "module", "type": "string", "enum": null, "required": false, "description": "Nest module name (optional)"}, {"name": "useCase", "type": "string", "enum": null, "required": false, "description": "Command or query name (optional)"}, {"name": "expression", "type": "string", "enum": null, "required": false, "description": "Cron expression (optional, default every hour)"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/infrastructure/scheduling/{name}.cron.ts (or src/core/scheduling if no module)", "when": null}, {"path": "{name}.cron.spec.ts (only if useCase is provided)", "when": "useCase"}]},
  {"id": "nest-entity", "title": "nest-entity", "area": "NestJS", "description": "Create a Nest domain entity", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Artifact name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Nest module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/domain/{name}.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/domain/{name}.spec.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/index.ts (updated)", "when": null}]},
  {"id": "nest-errors", "title": "nest-errors", "area": "NestJS", "description": "Create Nest module errors and HTTP failure mapper", "args": [{"name": "module", "type": "string", "enum": null, "required": true, "description": "Nest module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/domain/{module}.errors.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/http/{module}.failure.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/http/{module}.failure.spec.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/index.ts (updated)", "when": null}]},
  {"id": "nest-event-consumer", "title": "nest-event-consumer", "area": "NestJS", "description": "Create a Nest event consumer", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Event name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Nest module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}, {"name": "useCase", "type": "string", "enum": null, "required": true, "description": "Command or query name"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/infrastructure/events/{name}.consumer.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/events/{name}.consumer.spec.ts", "when": null}]},
  {"id": "nest-event-publisher", "title": "nest-event-publisher", "area": "NestJS", "description": "Create a Nest event publisher", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Event name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Nest module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/infrastructure/events/{name}.publisher.ts", "when": null}]},
  {"id": "nest-event", "title": "nest-event", "area": "NestJS", "description": "Create a Nest event payload", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Event name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}], "outputs": [{"path": "microservices/{service}/src/core/events/{name}.event.ts", "when": null}]},
  {"id": "nest-feature", "title": "nest-feature", "area": "NestJS", "description": "Create a Nest feature with domain, use case and optional HTTP/persistence adapters", "args": [{"name": "service", "type": "string", "enum": null, "required": true, "description": "Existing Nest service name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Feature module name"}, {"name": "entity", "type": "string", "enum": null, "required": true, "description": "Domain entity name"}, {"name": "repository", "type": "string", "enum": null, "required": false, "description": "Repository name (defaults to entity)"}, {"name": "useCase", "type": "string", "enum": null, "required": true, "description": "Command or query name"}, {"name": "kind", "type": "string", "enum": ["command", "query"], "required": true, "description": "Whether to generate a command or query use case"}, {"name": "controller", "type": "boolean", "enum": null, "required": false, "description": "Generate an HTTP controller for the use case"}, {"name": "persistence", "type": "boolean", "enum": null, "required": false, "description": "Generate MikroORM entity, mapper and repository adapter"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/ (module shell if new)", "when": null}, {"path": "microservices/{service}/src/modules/{module}/domain/{module}.errors.ts (if missing)", "when": null}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/http/{module}.failure.ts (if missing)", "when": null}, {"path": "microservices/{service}/src/modules/{module}/domain/{entity}.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/domain/{repository}.repository.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/application/{useCase}/{useCase}.cmd.ts or .qry.ts", "when": null}, {"path": "application spec for the use case", "when": null}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/persistence/{entity}.orm-entity.ts", "when": "persistence"}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/persistence/{entity}.mapper.ts", "when": "persistence"}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/persistence/{entity}.mapper.spec.ts", "when": "persistence"}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/persistence/{entity}.mikro-orm-repository.ts", "when": "persistence"}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/persistence/{entity}.mikro-orm-repository.spec.ts", "when": "persistence"}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/http/{useCase}/{useCase}.controller.ts", "when": "controller"}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/http/{useCase}/{useCase}.dto.ts", "when": "controller"}]},
  {"id": "nest-health", "title": "nest-health", "area": "NestJS", "description": "Add health and readiness endpoints using @nestjs/terminus", "args": [{"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}, {"name": "module", "type": "string", "enum": null, "required": false, "description": "Nest module name (optional, registers in app.module if omitted)"}], "outputs": [{"path": "microservices/{service}/src/health/health.controller.ts", "when": null}, {"path": "microservices/{service}/src/health/health.controller.spec.ts", "when": null}, {"path": "app module (updated)", "when": null}]},
  {"id": "nest-local-dev", "title": "nest-local-dev", "area": "NestJS", "description": "Create local development setup with Docker Compose and environment files", "args": [{"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}, {"name": "port", "type": "number", "enum": null, "required": false, "description": "Service port (default: 3000)"}, {"name": "dbPort", "type": "number", "enum": null, "required": false, "description": "PostgreSQL port (default: 5432)"}], "outputs": [{"path": "microservices/{service}/docker-compose.yml (if missing)", "when": null}, {"path": "microservices/{service}/.env.example (if missing)", "when": null}, {"path": "microservices/{service}/.env (if missing)", "when": null}]},
  {"id": "nest-mapper", "title": "nest-mapper", "area": "NestJS", "description": "Create a Nest persistence mapper", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Artifact name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Nest module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/infrastructure/persistence/{name}.mapper.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/persistence/{name}.mapper.spec.ts", "when": null}]},
  {"id": "nest-mikro-orm-repository", "title": "nest-mikro-orm-repository", "area": "NestJS", "description": "Create a Nest MikroORM repository adapter", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Artifact name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Nest module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/infrastructure/persistence/{name}.mikro-orm-repository.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/infrastructure/persistence/{name}.mikro-orm-repository.spec.ts", "when": null}]},
  {"id": "nest-module", "title": "nest-module", "area": "NestJS", "description": "Create a Nest feature module shell", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}], "outputs": [{"path": "microservices/{service}/src/modules/{name}/{name}.module.ts", "when": null}, {"path": "microservices/{service}/src/modules/{name}/index.ts", "when": null}, {"path": "microservices/{service}/src/app.module.ts or src/app/app.module.ts (updated)", "when": null}]},
  {"id": "nest-orm-entity", "title": "nest-orm-entity", "area": "NestJS", "description": "Create a Nest MikroORM persistence entity", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Artifact name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Nest module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/infrastructure/persistence/{name}.orm-entity.ts", "when": null}]},
  {"id": "nest-query", "title": "nest-query", "area": "NestJS", "description": "Create a Nest query use case", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Use-case name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Nest module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}, {"name": "repository", "type": "string", "enum": null, "required": true, "description": "Entity repository name"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/application/{name}/{name}.qry.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/application/{name}/{name}.qry.spec.ts", "when": null}]},
  {"id": "nest-repository", "title": "nest-repository", "area": "NestJS", "description": "Create a Nest domain repository contract", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Artifact name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Nest module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/domain/{name}.repository.ts", "when": null}]},
  {"id": "nest-service", "title": "nest-service", "area": "Workspace", "description": "Create a NestJS service with MikroORM, OpenAPI and Swagger wiring", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Service name"}, {"name": "scope", "type": "string", "enum": null, "required": true, "description": "Business scope tag without the scope: prefix"}], "outputs": [{"path": "microservices/{name}/ (Nx Nest application scaffold)", "when": null}, {"path": "microservices/{name}/src/core/persistence/mikro-orm.config.ts", "when": null}, {"path": "microservices/{name}/src/core/persistence/mikro-orm.module.ts", "when": null}, {"path": "microservices/{name}/src/core/config/env.validation.ts", "when": null}, {"path": "microservices/{name}/src/generate-openapi.ts", "when": null}, {"path": "microservices/{name}/src/app.module.ts or src/app/app.module.ts (updated)", "when": null}, {"path": "microservices/{name}/src/main.ts (updated)", "when": null}, {"path": "microservices/{name}/project.json (updated)", "when": null}, {"path": "package.json (dependencies updated)", "when": null}]},
  {"id": "nest-value-object", "title": "nest-value-object", "area": "NestJS", "description": "Create a Nest domain value object", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Artifact name"}, {"name": "module", "type": "string", "enum": null, "required": true, "description": "Nest module name"}, {"name": "service", "type": "string", "enum": null, "required": true, "description": "Nest service name"}], "outputs": [{"path": "microservices/{service}/src/modules/{module}/domain/{name}.vo.ts", "when": null}, {"path": "microservices/{service}/src/modules/{module}/domain/{name}.vo.spec.ts", "when": null}]},
  {"id": "shared-library", "title": "shared-library", "area": "Workspace", "description": "Create a shared TypeScript library", "args": [{"name": "name", "type": "string", "enum": null, "required": true, "description": "Shared library name"}], "outputs": [{"path": "packages/shared/{name}/ (Nx JS library scaffold)", "when": null}, {"path": "packages/shared/{name}/README.md", "when": null}]},
  {"id": "ui-library", "title": "ui-library", "area": "Workspace", "description": "Create the UI library and Storybook tooling", "args": [], "outputs": [{"path": "packages/frontend/ui/ (Nx Angular library + Storybook scaffold)", "when": null}, {"path": "packages/frontend/ui (Storybook repairs)", "when": null}]},
];

const root = document.getElementById("generator-catalog-app");
if (root) {
  const defaults = {
    name: "customer", app: "portal", module: "customers", service: "customers",
    entity: "customer", repository: "customer", useCase: "create-customer",
    kind: "command", scope: "sales", port: "4300", dbPort: "5432",
    expression: "0 * * * *", apiUrl: "http://localhost:3000", backendProject: "customers",
    client: "customers",
  };
  const state = {
    selected: generators[0]?.id,
    checked: new Set(),
    values: {},
    selectedFile: "",
    collapsedFolders: new Set(),
    search: "",
    preview: {
      key: "",
      status: "idle",
      files: [],
      error: null,
      controller: null,
    },
  };
  const previewApi = window.__PREVIEW_API__ || "http://127.0.0.1:8787/api/preview";
  let previewTimer;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function initGenerator(generator) {
    state.checked = new Set(generator.args.filter(arg => arg.required).map(arg => arg.name));
    state.values = {};
    generator.args.forEach(arg => {
      state.values[arg.name] = defaults[arg.name] ?? (arg.enum?.[0] ?? "example");
    });
    state.selectedFile = "";
    state.preview = { key: "", status: "idle", files: [], error: null, controller: null };
  }

  function currentOptions(generator) {
    const options = {};
    generator.args.forEach(arg => {
      if (!state.checked.has(arg.name)) return;
      if (arg.type === "boolean") {
        options[arg.name] = true;
        return;
      }
      const value = valueFor(arg.name);
      options[arg.name] = arg.type === "number" ? Number(value) : value;
    });
    return options;
  }

  function commandText(generator) {
    const flags = generator.args
      .filter(arg => state.checked.has(arg.name))
      .map(arg => shellQuote(arg.type === "boolean" ? `--${arg.name}` : `--${arg.name}=${valueFor(arg.name)}`));
    return `nx g @nx-clean-architecture/plugin:${generator.id}${flags.length ? ` ${flags.join(" ")}` : ""}`;
  }

  function updateCommand(command, generator) {
    command.textContent = commandText(generator);
  }

  async function ensurePreview(generator, renderAfter = true) {
    const key = `${generator.id}:${JSON.stringify(currentOptions(generator))}`;
    if (state.preview.key === key && (state.preview.status === "loading" || state.preview.status === "ready")) {
      return;
    }
    if (state.preview.controller) state.preview.controller.abort();
    const controller = new AbortController();
    state.preview.key = key;
    state.preview.status = "loading";
    state.preview.files = [];
    state.preview.error = null;
    state.preview.controller = controller;
    if (renderAfter) render();

    try {
      const response = await fetch(previewApi, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ generator: generator.id, options: currentOptions(generator) }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || `Preview request failed with ${response.status}`);
      }
      const data = await response.json();
      if (controller.signal.aborted || state.preview.key !== key) return;
      state.preview.status = "ready";
      state.preview.files = (data.changes || []).map(change => ({
        path: change.path,
        type: change.type,
        content: change.content,
        source: String(change.type || "generated").toLowerCase(),
      }));
      state.preview.controller = null;
      render();
    } catch (error) {
      if (controller.signal.aborted || state.preview.key !== key) return;
      state.preview.status = "error";
      state.preview.error = error.message;
      state.preview.controller = null;
      render();
    }
  }

  function valueFor(name) {
    if (name === "repository" && !state.checked.has("repository")) {
      return state.values.entity || defaults.entity;
    }
    return state.values[name] || defaults[name] || `{{${name}}}`;
  }

  function interpolate(value) {
    return value.replace(/\{([A-Za-z][A-Za-z0-9]*)\}/g, (_match, key) => valueFor(key));
  }

  function projectRoot(generator) {
    if (generator.id.startsWith("angular-") || generator.id === "angular-application") {
      return `apps/${valueFor("app")}`;
    }
    if (generator.id.startsWith("nest-") || generator.id === "nest-service") {
      return `microservices/${valueFor("service")}`;
    }
    return "packages";
  }

  function normalizeOutput(generator, output) {
    let path = output.path;
    const conditionalNote = path.match(/^\{name\}\.cron\.spec\.ts/);
    if (path === "application spec for the use case") {
      const extension = valueFor("kind") === "command" ? "cmd" : "qry";
      const base = generator.id === "nest-feature"
        ? `${projectRoot(generator)}/src/modules/${valueFor("module")}`
        : `${projectRoot(generator)}/src/app/modules/${valueFor("module")}`;
      path = `${base}/application/${valueFor("useCase")}/${valueFor("useCase")}.${extension}.spec.ts`;
    } else if (path === "module file (controllers updated)") {
      path = `${projectRoot(generator)}/src/modules/${valueFor("module")}/${valueFor("module")}.module.ts`;
    } else if (path === "app module (updated)") {
      path = `${projectRoot(generator)}/src/app.module.ts`;
    } else if (path.includes("{name}.page.ts/html/scss/spec")) {
      const base = `apps/${valueFor("app")}/src/app/pages/${valueFor("page")}`;
      return ["ts", "html", "scss", "spec.ts"].map(ext => `${base}/${valueFor("page")}.page.${ext}`);
    } else if (path.includes(".cmd.ts or .qry.ts")) {
      const extension = valueFor("kind") === "command" ? "cmd" : "qry";
      path = path.split(" or ")[0].replace(/\\.cmd\\.ts$/, `.${extension}.ts`);
    } else if (conditionalNote) {
      path = state.checked.has("module")
        ? `${projectRoot(generator)}/src/modules/${valueFor("module")}/infrastructure/scheduling/${valueFor("name")}.cron.spec.ts`
        : `${projectRoot(generator)}/src/core/scheduling/${valueFor("name")}.cron.spec.ts`;
    } else if (path.includes(" or ")) {
      if (generator.id === "nest-cron-job") {
        path = state.checked.has("module")
          ? `${projectRoot(generator)}/src/modules/${valueFor("module")}/infrastructure/scheduling/${valueFor("name")}.cron.ts`
          : `${projectRoot(generator)}/src/core/scheduling/${valueFor("name")}.cron.ts`;
      } else if (generator.id === "nest-module") {
        path = `${projectRoot(generator)}/src/app/app.module.ts`;
      } else if (generator.id === "nest-service" || generator.id === "nest-health") {
        path = `${projectRoot(generator)}/src/app.module.ts`;
      } else {
        path = path.split(" or ")[0];
      }
    }

    path = interpolate(path)
      .replace(/\s+\([^)]*\)$/g, "")
      .replace(/\s+\(.*$/g, "")
      .trim();
    if (!path || !path.includes("/")) path = `${projectRoot(generator)}/${path}`;
    return [path];
  }

  function scaffoldChildren(generator, folder) {
    const id = generator.id;
    const base = folder.replace(/\/$/, "");
    if (id === "angular-application") return [
      `${base}/project.json`, `${base}/src/main.ts`, `${base}/src/app/app.routes.ts`,
      `${base}/src/environments/environment.ts`,
    ];
    if (id === "nest-service") return [
      `${base}/project.json`, `${base}/src/main.ts`, `${base}/src/app.module.ts`,
      `${base}/src/core/persistence/mikro-orm.module.ts`,
    ];
    if (id === "shared-library" || id === "design-system") return [
      `${base}/project.json`, `${base}/package.json`, `${base}/src/index.ts`, `${base}/README.md`,
    ];
    if (id === "ui-library") return [
      `${base}/project.json`, `${base}/package.json`, `${base}/src/index.ts`, `${base}/.storybook/main.ts`,
    ];
    if (id === "api-client") return [
      `${base}/project.json`, `${base}/package.json`, `${base}/src/index.ts`, `${base}/README.md`,
    ];
    if (id === "docs") return [
      `${base}/project.json`, `${base}/pyproject.toml`, `${base}/zensical.toml`, `${base}/content/index.md`,
    ];
    return [];
  }

  function collectFiles(generator) {
    const files = [];
    const seen = new Set();
    const add = (path, source = "generator") => {
      const normalized = path.replace(/\\/g, "/").replace(/\/{2,}/g, "/");
      if (!normalized || seen.has(normalized)) return;
      seen.add(normalized);
      files.push({ path: normalized, source });
    };

    generator.outputs
      .filter(output => !output.when || state.checked.has(output.when))
      .forEach(output => {
        const raw = output.path;
        if (/\(Nx .*scaffold\)|Zensical docs project/.test(raw)) {
          const folder = interpolate(raw.split(" (")[0].replace(/\/$/, ""));
          scaffoldChildren(generator, folder).forEach(path => add(path, "scaffold"));
          return;
        }
        normalizeOutput(generator, output).forEach(path => add(path, /updated/.test(raw) ? "updated" : "generator"));
      });

    return files.sort((a, b) => a.path.localeCompare(b.path));
  }

  function buildTree(files) {
    const tree = { folders: new Map(), files: [], path: "" };
    files.forEach(file => {
      const parts = file.path.split("/").filter(Boolean);
      let folder = tree;
      parts.slice(0, -1).forEach((part, index) => {
        const path = parts.slice(0, index + 1).join("/");
        if (!folder.folders.has(part)) folder.folders.set(part, { folders: new Map(), files: [], path });
        folder = folder.folders.get(part);
      });
      folder.files.push(file);
    });
    return tree;
  }

  function displayName(file) {
    return file.path.split("/").pop() || file.path;
  }

  function pascalCase(value) {
    return value.split(/[^A-Za-z0-9]+/).filter(Boolean).map(part => part[0].toUpperCase() + part.slice(1)).join("");
  }

  function fileContent(generator, file) {
    const name = valueFor("name");
    const symbol = pascalCase(valueFor("entity") || name);
    const module = pascalCase(valueFor("module"));
    const useCase = pascalCase(valueFor("useCase"));
    const relative = file.path;
    const extension = relative.split(".").pop();
    const suffix = displayName(file);

    if (file.source === "updated") {
      return `// Existing workspace file updated by ${generator.id}.\n// The final contents depend on the target project's current configuration.\n\n// Relevant change: register ${module || symbol} in the existing application/module.\n`;
    }
    if (file.source === "scaffold") {
      if (suffix === "project.json") return JSON.stringify({
        name: generator.id === "angular-application" ? valueFor("app") : generator.id === "nest-service" ? valueFor("name") : name,
        root: relative.split("/").slice(0, -1).join("/"),
        projectType: "application",
        sourceRoot: `${relative.split("/").slice(0, -1).join("/")}/src`,
      }, null, 2);
      if (suffix === "package.json") return JSON.stringify({ name: `@org/${name}`, private: true, type: "module" }, null, 2);
      if (suffix.endsWith(".md")) return `# ${pascalCase(name)}\n\nGenerated project documentation.\n`;
      if (suffix === "zensical.toml") return `[project]\nsite_name = "${pascalCase(name)}"\ndocs_dir = "content"\nsite_dir = "site"\n`;
      if (suffix === "pyproject.toml") return `[project]\nname = "docs"\nversion = "0.0.0"\ndependencies = ["zensical"]\n`;
      if (suffix.endsWith(".html")) return `<main>\n  <h1>${symbol}</h1>\n</main>\n`;
      if (suffix.endsWith(".ts")) return `// Scaffold preview from ${generator.id}\n// Nx may add workspace- and version-specific files.\n\nexport const ${name.replace(/-/g, "_")} = true;\n`;
      return `# Scaffold preview\n# Generated by ${generator.id}\n`;
    }
    if (extension === "json") return JSON.stringify({ name: generator.id, generatedBy: `@nx-clean-architecture/plugin:${generator.id}` }, null, 2);
    if (extension === "html") return `<section class="${name}">\n  <h1>${pascalCase(name)}</h1>\n</section>\n`;
    if (extension === "scss") return `.${name} {\n  display: block;\n}\n`;
    if (extension === "yml" || extension === "yaml") return `services:\n  ${valueFor("service")}:\n    image: postgres:latest\n    ports:\n      - "${valueFor("dbPort")}:5432"\n`;
    if (extension === "env" || suffix.endsWith(".example")) return `NODE_ENV=development\nPORT=${valueFor("port")}\nDATABASE_URL=postgresql://postgres:postgres@localhost:${valueFor("dbPort")}/${valueFor("service")}\n`;
    if (extension === "md") return `# ${pascalCase(name)}\n\nGenerated by ${generator.id}.\n`;
    if (extension === "toml") return `[project]\nname = "docs"\nversion = "0.0.0"\n`;
    if (suffix.includes("spec.")) return `import { describe, expect, it } from 'vitest';\n\ndescribe('${suffix.replace(/\.spec\.ts$/, "")}', () => {\n  it('creates the generated artifact', () => {\n    expect(true).toBe(true);\n  });\n});\n`;

    const snippets = {
      "angular-model": `export interface ${symbol} {\n  readonly id: string;\n}\n`,
      "angular-repository": `export interface ${symbol}Repository {\n  findById(id: string): Promise<${symbol} | undefined>;\n}\n`,
      "angular-command": `export class ${useCase}Command {\n  constructor(private readonly repository: ${pascalCase(valueFor("repository"))}Repository) {}\n\n  async execute(input: unknown): Promise<void> {\n    // Implement the ${valueFor("name")} use case.\n  }\n}\n`,
      "angular-query": `export class ${useCase}Query {\n  constructor(private readonly repository: ${pascalCase(valueFor("repository"))}Repository) {}\n\n  async execute(id: string): Promise<unknown> {\n    return this.repository.findById(id);\n  }\n}\n`,
      "nest-entity": `export class ${symbol} {\n  constructor(readonly id: string) {}\n}\n`,
      "nest-value-object": `export class ${symbol}ValueObject {\n  private constructor(readonly value: string) {}\n\n  static create(value: string): ${symbol}ValueObject {\n    return new ${symbol}ValueObject(value);\n  }\n}\n`,
      "nest-repository": `export interface ${symbol}Repository {\n  findById(id: string): Promise<${symbol} | undefined>;\n}\n`,
      "nest-command": `export class ${useCase}Command {\n  constructor(private readonly repository: ${pascalCase(valueFor("repository"))}Repository) {}\n\n  async execute(input: unknown): Promise<void> {\n    // Implement the ${valueFor("name")} use case.\n  }\n}\n`,
      "nest-query": `export class ${useCase}Query {\n  constructor(private readonly repository: ${pascalCase(valueFor("repository"))}Repository) {}\n\n  async execute(id: string): Promise<unknown> {\n    return this.repository.findById(id);\n  }\n}\n`,
      "nest-event": `export class ${pascalCase(name)}Event {\n  constructor(readonly occurredAt = new Date()) {}\n}\n`,
      "nest-cron-job": `@Cron('${valueFor("expression")}')\nasync handle(): Promise<void> {\n  // Scheduled task: ${name}\n}\n`,
      "nest-controller": `@Controller('${name}')\nexport class ${pascalCase(name)}Controller {\n  constructor(private readonly ${useCase[0]?.toLowerCase()}${useCase.slice(1)}: ${useCase}${valueFor("kind") === "query" ? "Query" : "Command"}) {}\n}\n`,
      "nest-orm-entity": `@Entity()\nexport class ${symbol}OrmEntity {\n  @PrimaryKey()\n  id!: string;\n}\n`,
      "nest-mapper": `export class ${symbol}Mapper {\n  static toDomain(entity: ${symbol}OrmEntity): ${symbol} {\n    return new ${symbol}(entity.id);\n  }\n}\n`,
      "nest-event-publisher": `export class ${pascalCase(name)}Publisher {\n  async publish(event: ${pascalCase(name)}Event): Promise<void> {\n    // Publish ${valueFor("name")}.\n  }\n}\n`,
      "nest-event-consumer": `export class ${pascalCase(name)}Consumer {\n  async handle(event: ${pascalCase(name)}Event): Promise<void> {\n    // Dispatch to ${useCase}.\n  }\n}\n`,
      "nest-module": `@Module({\n  imports: [],\n  controllers: [],\n  providers: [],\n})\nexport class ${module}Module {}\n`,
      "nest-errors": `export class ${module}Error extends Error {\n  constructor(message: string) {\n    super(message);\n  }\n}\n`,
      "angular-environment": `export const environment = {\n  production: ${suffix.includes("prod") ? "true" : "false"},\n  apiUrl: '${valueFor("apiUrl")}',\n};\n`,
    };
    if (snippets[generator.id]) return snippets[generator.id];
    return `// Preview for ${relative}\n// Generated by @nx-clean-architecture/plugin:${generator.id}\n\nexport class ${pascalCase(name)} {\n  // Add ${generator.description.toLowerCase()}.\n}\n`;
  }

  function renderEditor(editor, generator, file) {
    editor.replaceChildren();
    const toolbar = element("div", "editor-toolbar");
    const windowControls = element("div", "editor-window-controls");
    ["", "", ""].forEach(() => windowControls.appendChild(element("span", "editor-window-dot")));
    toolbar.appendChild(windowControls);
    const tab = element("div", "editor-tab", file ? displayName(file) : "Select a file");
    toolbar.appendChild(tab);
    toolbar.appendChild(element("span", "editor-language", file ? displayName(file).split(".").pop().toUpperCase() : "PREVIEW"));
    editor.appendChild(toolbar);
    const path = element("div", "editor-path", file?.path || "Choose a file in the explorer");
    editor.appendChild(path);
    const body = element("div", "editor-body");
    body.setAttribute("role", "region");
    body.setAttribute("aria-label", "File content preview");
    if (!file) {
      body.className = "editor-empty";
      body.textContent = "Select a file to inspect its content preview.";
      editor.appendChild(body);
      return;
    }
    const lines = String(file?.content ?? fileContent(generator, file)).replace(/\n$/, "").split("\n");
    lines.forEach((line, index) => {
      body.appendChild(element("span", "editor-line-number", String(index + 1)));
      const codeLine = element("span", "editor-line");
      const tokens = line.split(/(\/\/.*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|@[A-Za-z_$][\w$]*|\b(?:export|import|from|class|interface|type|const|let|return|async|await|new|readonly|private|public|static|constructor|if|else|throw|extends|implements|default|true|false)\b|\b\d+\b)/g);
      tokens.forEach(token => {
        if (!token) return;
        const tokenClass = token.startsWith("//") ? "token-comment"
          : /^["'`]/.test(token) ? "token-string"
            : token.startsWith("@") ? "token-decorator"
              : /^\d+$/.test(token) ? "token-number"
                : /^(export|import|from|class|interface|type|const|let|return|async|await|new|readonly|private|public|static|constructor|if|else|throw|extends|implements|default|true|false)$/.test(token)
                  ? "token-keyword"
                  : "";
        codeLine.appendChild(element("span", tokenClass, token));
      });
      body.appendChild(codeLine);
    });
    editor.appendChild(body);
    const status = element("div", "editor-status");
    status.append(element("span", "", "Preview only"), element("span", "", `${lines.length} lines`));
    editor.appendChild(status);
  }

  function renderWorkspace(workspace, editor, generator) {
    workspace.replaceChildren();
    if (state.preview.status === "loading") {
      workspace.appendChild(element("div", "editor-empty", "Running generator preview…"));
      return;
    }
    if (state.preview.status === "error") {
      workspace.appendChild(element("div", "editor-empty", state.preview.error || "Preview failed."));
      return;
    }
    const files = state.preview.files || [];
    const previousFileName = state.selectedFile.split("/").pop();
    const selectedFile = files.find(file => file.path === state.selectedFile)
      || files.find(file => displayName(file) === previousFileName)
      || files[0];
    state.selectedFile = selectedFile?.path || "";
    const treePane = element("section", "file-tree");
    treePane.setAttribute("aria-label", "Generated file tree");
    const treeHeader = element("div", "tree-header");
    treeHeader.append(element("h3", "tree-heading", "Files"), element("span", "tree-count", String(files.length)));
    treePane.appendChild(treeHeader);
    const list = element("div", "tree-list");
    const tree = buildTree(files);
    const editorPane = element("section", "editor");
    editorPane.setAttribute("aria-label", "File editor preview");

    function walk(node, parent, depth) {
      [...node.folders.entries()].sort(([a], [b]) => a.localeCompare(b)).forEach(([name, child]) => {
        const group = element("div", "tree-group");
        const expanded = !state.collapsedFolders.has(child.path);
        const folder = element("button", "tree-folder");
        folder.type = "button";
        folder.setAttribute("aria-expanded", String(expanded));
        folder.setAttribute("aria-label", `${expanded ? "Collapse" : "Expand"} ${child.path}`);
        folder.style.setProperty("--tree-depth", depth);
        folder.append(element("span", "tree-chevron", expanded ? "⌄" : "›"), element("span", "folder-icon", "▰"), element("span", "tree-name", name));
        const children = element("div", "tree-children");
        children.hidden = !expanded;
        folder.addEventListener("click", () => {
          const isExpanded = folder.getAttribute("aria-expanded") === "true";
          if (isExpanded) state.collapsedFolders.add(child.path);
          else state.collapsedFolders.delete(child.path);
          folder.setAttribute("aria-expanded", String(!isExpanded));
          folder.setAttribute("aria-label", `${!isExpanded ? "Collapse" : "Expand"} ${child.path}`);
          children.hidden = isExpanded;
          folder.querySelector(".tree-chevron").textContent = isExpanded ? "›" : "⌄";
        });
        group.append(folder, children);
        parent.appendChild(group);
        walk(child, children, depth + 1);
      });
      node.files.sort((a, b) => displayName(a).localeCompare(displayName(b))).forEach(file => {
        const button = element("button", "tree-file");
        button.type = "button";
        button.style.setProperty("--tree-depth", depth);
        button.title = file.path;
        button.setAttribute("aria-label", `Open ${file.path}`);
        button.setAttribute("aria-current", file.path === state.selectedFile ? "page" : "false");
        if (file.path === state.selectedFile) button.classList.add("is-active");
        const extension = displayName(file).split(".").pop().toLowerCase();
        const iconClass = ["ts", "tsx", "js", "json", "html", "scss", "md", "yml", "yaml", "toml"].includes(extension) ? `file-icon file-icon--${extension}` : "file-icon";
        button.append(element("span", iconClass, extension.slice(0, 4).toUpperCase()), element("span", "tree-name", displayName(file)));
        button.addEventListener("click", () => {
          state.selectedFile = file.path;
          workspace.querySelectorAll(".tree-file").forEach(item => {
            item.classList.remove("is-active");
            item.setAttribute("aria-current", "false");
          });
          button.classList.add("is-active");
          button.setAttribute("aria-current", "page");
          renderEditor(editorPane, generator, file);
          if (workspace.clientWidth < 672) {
            const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            editorPane.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
          }
        });
        parent.appendChild(button);
      });
    }
    walk(tree, list, 0);
    if (!files.length) list.appendChild(element("p", "editor-empty", "No files for the current options."));
    treePane.appendChild(list);
    renderEditor(editorPane, generator, selectedFile);
    workspace.append(treePane, editorPane);
  }

  function shellQuote(value) {
    return /^[A-Za-z0-9_./:@%+=,-]+$/.test(value) ? value : `'${value.replaceAll("'", `'"'"'`)}'`;
  }

  function updatePreview(generator, command, workspace, editor) {
    const flags = generator.args
      .filter(arg => state.checked.has(arg.name))
      .map(arg => shellQuote(arg.type === "boolean" ? `--${arg.name}` : `--${arg.name}=${valueFor(arg.name)}`));
    command.textContent = `nx g @nx-clean-architecture/plugin:${generator.id}${flags.length ? ` ${flags.join(" ")}` : ""}`;
    renderWorkspace(workspace, editor, generator);
  }

  function render() {
    root.replaceChildren();
    const generator = generators.find(item => item.id === state.selected);
    if (!generator) return;

    const page = element("section", "catalog-page");
    const hero = element("header", "catalog-hero");
    const heroCopy = element("div", "catalog-hero-copy");
    heroCopy.append(
      element("div", "catalog-kicker", "GENERATOR WORKBENCH"),
      element("h2", "catalog-hero-title", "From options to files."),
      element("p", "catalog-hero-description", "Set the inputs. Follow the output.")
    );
    const heroAside = element("div", "catalog-hero-aside");
    heroAside.append(
      element("div", "catalog-total-group", ""),
      element("div", "catalog-flow", "LIVE PREVIEW")
    );
    heroAside.querySelector(".catalog-total-group").append(
      element("strong", "catalog-total", String(generators.length)),
      element("span", "catalog-total-label", "generators")
    );
    hero.append(heroCopy, heroAside);
    page.appendChild(hero);

    const shell = element("div", "generator-catalog");
    const sidebar = element("aside", "catalog-sidebar");
    const sidebarHeader = element("div", "sidebar-header");
    sidebarHeader.append(element("h3", "", "Generators"), element("span", "sidebar-count", String(generators.length)));
    sidebar.appendChild(sidebarHeader);
    const mobilePickerLabel = element("label", "mobile-picker-label");
    mobilePickerLabel.appendChild(element("span", "", "Choose a generator"));
    const mobilePicker = element("select", "mobile-generator-picker");
    mobilePicker.setAttribute("aria-label", "Choose a generator");
    [...new Set(generators.map(item => item.area))].forEach(area => {
      const optionGroup = document.createElement("optgroup");
      optionGroup.label = area;
      generators.filter(item => item.area === area).forEach(item => {
        const option = element("option", "", item.id);
        option.value = item.id;
        option.selected = item.id === generator.id;
        optionGroup.appendChild(option);
      });
      mobilePicker.appendChild(optionGroup);
    });
    mobilePicker.addEventListener("change", event => {
      const selected = generators.find(item => item.id === event.target.value);
      if (!selected) return;
      state.selected = selected.id;
      initGenerator(selected);
      render();
    });
    mobilePickerLabel.appendChild(mobilePicker);
    sidebar.appendChild(mobilePickerLabel);
    const search = element("input", "generator-search");
    search.type = "search";
    search.placeholder = "Filter generators…";
    search.setAttribute("aria-label", "Filter generators");
    search.value = state.search;
    search.addEventListener("input", event => {
      state.search = event.target.value;
      render();
      const nextSearch = root.querySelector(".generator-search");
      nextSearch?.focus();
      nextSearch?.setSelectionRange(state.search.length, state.search.length);
    });
    sidebar.appendChild(search);
    const generatorList = element("nav", "generator-list");
    generatorList.setAttribute("aria-label", "Generator catalog");
    const filtered = generators.filter(item => `${item.id} ${item.description} ${item.area}`.toLowerCase().includes(state.search.toLowerCase()));
    sidebar.querySelector(".sidebar-count").textContent = String(filtered.length);
    sidebar.querySelector(".sidebar-count").setAttribute("aria-label", `${filtered.length} matching generators`);
    const areas = [...new Set(filtered.map(item => item.area))];
    if (!filtered.length) {
      generatorList.appendChild(element("p", "generator-no-results", `No generators match “${state.search}”.`));
    }
    areas.forEach(area => {
      const group = element("div", "generator-group");
      const areaGenerators = filtered.filter(item => item.area === area);
      const areaHeader = element("div", "generator-group-heading");
      areaHeader.append(element("span", "generator-area", area), element("span", "area-count", String(areaGenerators.length).padStart(2, "0")));
      group.appendChild(areaHeader);
      areaGenerators.forEach(item => {
        const button = element("button", `generator-link${item.id === generator.id ? " is-active" : ""}`);
        button.type = "button";
        button.setAttribute("aria-pressed", String(item.id === generator.id));
        button.append(element("span", "generator-link-mark"), element("span", "generator-link-name", item.id));
        button.addEventListener("click", () => {
          state.selected = item.id;
          initGenerator(item);
          render();
        });
        group.appendChild(button);
      });
      generatorList.appendChild(group);
    });
    sidebar.appendChild(generatorList);

    const main = element("main", "catalog-main");
    const generatorHeading = element("div", "generator-heading");
    const headingCopy = element("div", "");
    headingCopy.append(element("div", "generator-area", generator.area), element("h2", "generator-title", generator.id));
    headingCopy.appendChild(element("p", "generator-description", generator.description || "No description provided in the generator registration."));
    const signature = element("span", "generator-signature", "NX GENERATOR");
    generatorHeading.append(headingCopy, signature);
    main.appendChild(generatorHeading);

    const argsHeading = element("div", "section-heading");
    const optionalCount = generator.args.filter(arg => !arg.required).length;
    argsHeading.append(
      element("h3", "", "Arguments"),
      element("span", "section-hint", optionalCount ? `${optionalCount} optional` : "All required")
    );
    main.appendChild(argsHeading);
    const table = element("table", "generator-args");
    const head = document.createElement("thead");
    const headerRow = document.createElement("tr");
    ["Use", "Argument", "Value", "What it controls"].forEach(label => headerRow.appendChild(element("th", "", label)));
    head.appendChild(headerRow);
    table.appendChild(head);
    const body = document.createElement("tbody");
    generator.args.forEach(arg => {
      const row = element("tr", state.checked.has(arg.name) ? "is-enabled" : "is-optional");
      const useCell = document.createElement("td");
      const enabled = document.createElement("input");
      enabled.type = "checkbox";
      enabled.checked = state.checked.has(arg.name);
      enabled.disabled = arg.required;
      enabled.setAttribute("aria-label", `${arg.required ? "Required" : "Include"} ${arg.name}`);
      enabled.addEventListener("change", event => {
        const active = event.target.checked;
        if (active) state.checked.add(arg.name);
        else state.checked.delete(arg.name);
        row.classList.toggle("is-enabled", active);
        row.classList.toggle("is-optional", !active);
        const control = valueCell.querySelector(".argument-value");
        if (control) control.disabled = !active;
        const booleanState = valueCell.querySelector(".argument-boolean");
        if (booleanState) booleanState.textContent = active ? "Enabled" : "Not included";
        updateCommand(command, generator);
        ensurePreview(generator);
      });
      useCell.appendChild(enabled);
      row.appendChild(useCell);
      const argumentCell = element("td", "argument-name");
      argumentCell.append(
        element("code", "", arg.name),
        element(
          "span",
          `argument-kind${arg.required ? " argument-kind--required" : " argument-kind--optional"}`,
          arg.required ? "Required" : "Optional"
        )
      );
      row.appendChild(argumentCell);
      const valueCell = document.createElement("td");
      if (arg.type === "boolean") {
        valueCell.appendChild(element("span", "argument-boolean", state.checked.has(arg.name) ? "Enabled" : "Not included"));
      } else if (arg.enum?.length) {
        const select = element("select", "argument-value");
        select.setAttribute("aria-label", `Value for ${arg.name}`);
        arg.enum.forEach(value => {
          const option = element("option", "", value);
          option.value = value;
          option.selected = valueFor(arg.name) === value;
          select.appendChild(option);
        });
        select.disabled = !state.checked.has(arg.name);
        select.addEventListener("change", event => {
          state.values[arg.name] = event.target.value;
          updateCommand(command, generator);
        ensurePreview(generator);
        });
        valueCell.appendChild(select);
      } else {
        const input = element("input", "argument-value");
        input.type = arg.type === "number" ? "number" : "text";
        input.value = valueFor(arg.name);
        input.disabled = !state.checked.has(arg.name);
        input.setAttribute("aria-label", `Value for ${arg.name}`);
        input.addEventListener("input", event => {
          state.values[arg.name] = event.target.value;
          updateCommand(command, generator);
          window.clearTimeout(previewTimer);
          previewTimer = window.setTimeout(() => ensurePreview(generator), 350);
        });
        valueCell.appendChild(input);
      }
      row.appendChild(valueCell);
      row.appendChild(element("td", "argument-description", arg.description || (arg.required ? "Required argument" : "Optional argument")));
      body.appendChild(row);
    });
    table.appendChild(body);
    if (generator.args.length) main.appendChild(table);
    else main.appendChild(element("p", "arguments-empty", "No arguments needed. This generator is ready to preview."));

    const commandHeading = element("div", "section-heading");
    const commandActions = element("div", "command-actions");
    const copyButton = element("button", "copy-command", "Copy");
    copyButton.type = "button";
    copyButton.setAttribute("aria-live", "polite");
    let copyResetTimer;
    function showCopyFeedback(label, copied) {
      window.clearTimeout(copyResetTimer);
      copyButton.textContent = label;
      copyButton.classList.toggle("is-copied", copied);
      copyResetTimer = window.setTimeout(() => {
        copyButton.textContent = "Copy";
        copyButton.classList.remove("is-copied");
      }, 1800);
    }
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(command.textContent);
        showCopyFeedback("Copied", true);
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(command);
        selection?.removeAllRanges();
        selection?.addRange(range);
        const copied = document.execCommand?.("copy");
        showCopyFeedback(copied ? "Copied" : "Selected", Boolean(copied));
      }
    });
    commandActions.append(element("span", "section-hint", "Copy into your terminal"), copyButton);
    commandHeading.append(element("h3", "", "Command"), commandActions);
    main.appendChild(commandHeading);
    const command = element("pre", "preview-command", commandText(generator));
    main.appendChild(command);
    const outputHeading = element("div", "section-heading output-heading");
    outputHeading.append(element("h3", "", "Workspace preview"), element("span", "live-badge", "LIVE"));
    main.appendChild(outputHeading);
    const workspace = element("div", "preview-workspace");
    const editor = document.createElement("div");
    main.appendChild(workspace);
    main.appendChild(element("p", "preview-note", "File contents are illustrative previews. Nx scaffolds and edits to existing files can vary with the workspace and installed Nx version."));
    shell.append(sidebar, main);
    page.appendChild(shell);
    root.appendChild(page);
    renderWorkspace(workspace, editor, generator);
    ensurePreview(generator, false);
  }

  initGenerator(generators.find(item => item.id === state.selected));
  render();
}
