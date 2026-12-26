export interface AngularFeatureGeneratorSchema {
  app: string;
  module: string;
  entity: string;
  repository?: string;
  useCase: string;
  kind: 'command' | 'query';
  page?: string;
  client?: string;
}
