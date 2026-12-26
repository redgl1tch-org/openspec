export interface NestCronJobGeneratorSchema {
  name: string;
  service: string;
  module?: string;
  useCase?: string;
  expression?: string;
}