export interface NestFeatureGeneratorSchema {
  service: string;
  module: string;
  entity: string;
  repository?: string;
  useCase: string;
  kind: 'command' | 'query';
  controller?: boolean;
  persistence?: boolean;
}
