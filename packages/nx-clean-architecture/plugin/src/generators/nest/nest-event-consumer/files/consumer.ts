import { Injectable } from '@nestjs/common';
import { <%= useCaseClass %> } from '<%= useCaseImport %>';

@Injectable()
export class <%= consumer %> {
  constructor(private readonly <%= useCaseCamel %>: <%= useCaseClass %>) {}

  async handle(event: { version: number; id: string }): Promise<void> {
    if (event.version !== 1) {
      throw new Error('Unsupported <%= name %> version');
    }
    await this.<%= useCaseCamel %>.exec({ id: event.id });
  }
}
