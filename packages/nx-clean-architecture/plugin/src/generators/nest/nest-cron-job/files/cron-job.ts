import { Cron } from '@nestjs/schedule';
<% if (hasUseCase) { %>import { <%= useCaseClass %> } from '<%= useCaseImport %>';
<% } %>

export class <%= className %> {
<% if (hasUseCase) { %>  constructor(private readonly <%= useCaseCamel %>: <%= useCaseClass %>) {}
<% } %>
  @Cron('<%= expression %>')
  async handle(): Promise<void> {
<% if (hasUseCase) { %>    await this.<%= useCaseCamel %>.exec({});
<% } else { %>    // TODO: implement scheduled work
<% } %>  }
}
