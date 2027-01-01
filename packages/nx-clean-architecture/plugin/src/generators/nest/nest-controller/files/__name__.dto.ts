import { ApiProperty } from '@nestjs/swagger';
<% if (kind === 'cmd') { %>
import { IsString } from 'class-validator';

export class <%= request %> {
  @ApiProperty()
  @IsString()
  id!: string;
}
<% } %>

export class <%= response %> {
  @ApiProperty()
  id!: string;
}
