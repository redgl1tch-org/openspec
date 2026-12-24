import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class <%= request %> {
  @ApiProperty()
  @IsString()
  name!: string;
}

export class <%= response %> {
  @ApiProperty()
  id!: string;
}
