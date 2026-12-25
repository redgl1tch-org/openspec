import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

@Entity()
export class <%= entity %>OrmEntity {
  @PrimaryKey()
  id!: string;

  @Property()
  name!: string;
}
