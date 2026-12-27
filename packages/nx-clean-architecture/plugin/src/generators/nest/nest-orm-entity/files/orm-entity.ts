import { Entity, PrimaryKey } from '@mikro-orm/decorators/legacy';

@Entity()
export class <%= entity %>OrmEntity {
  @PrimaryKey()
  id!: string;
}
