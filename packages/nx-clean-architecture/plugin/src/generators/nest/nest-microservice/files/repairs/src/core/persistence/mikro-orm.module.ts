import { Module } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import config from './mikro-orm.config';

const isOpenApiGeneration = process.env.OPENAPI_GENERATION === 'true';

@Module({
  imports: isOpenApiGeneration ? [] : [MikroOrmModule.forRootAsync({ useFactory: () => config })],
  providers: isOpenApiGeneration ? [{ provide: EntityManager, useValue: {} }] : [],
})
export class PersistenceModule {}
