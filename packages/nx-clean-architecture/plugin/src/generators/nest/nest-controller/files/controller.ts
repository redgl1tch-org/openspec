import { <% if (kind === 'cmd') { %>Body, Controller, Post<% } else { %>Controller, Get, Param<% } %> } from '@nestjs/common';
import { <% if (kind === 'qry') { %>ApiParam, <% } %>ApiTags } from '@nestjs/swagger';
import { <%= useCaseClass %> } from '<%= useCaseImport %>';
import { <%= mapper %> } from '../<%= moduleName %>.failure';
import { <% if (kind === 'cmd') { %><%= request %>, <% } %><%= response %> } from './<%= name %>.dto';

@ApiTags('<%= moduleName %>')
@Controller('<%= moduleName %>')
export class <%= controller %> {
  constructor(private readonly <%= useCaseCamel %>: <%= useCaseClass %>) {}

  <% if (kind === 'cmd') { %>@Post()
  async handle(@Body() body: <%= request %>): Promise<<%= response %>> {
    const result = await this.<%= useCaseCamel %>.exec({ id: body.id });
  <% } else { %>@Get(':id')
  @ApiParam({ name: 'id' })
  async handle(@Param('id') id: string): Promise<<%= response %>> {
    const result = await this.<%= useCaseCamel %>.exec({ id });
  <% } %>
    if (!result.ok) {
      throw <%= mapper %>(result.error);
    }
    return { id: result.value.id };
  }
}
