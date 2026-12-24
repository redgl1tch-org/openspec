import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { <%= useCaseClass %> } from '<%= useCaseImport %>';
import { <%= mapper %> } from '../<%= moduleName %>.failure';
import { <%= request %>, <%= response %> } from './<%= name %>.dto';

@ApiTags('<%= moduleName %>')
@Controller('<%= moduleName %>')
export class <%= controller %> {
  constructor(private readonly <%= useCaseCamel %>: <%= useCaseClass %>) {}

  @Post()
  async handle(@Body() body: <%= request %>): Promise<<%= response %>> {
    const result = await this.<%= useCaseCamel %>.exec({ name: body.name });
    if (!result.ok) {
      throw <%= mapper %>(result.error);
    }
    return { id: result.value.id };
  }
}
