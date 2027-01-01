import { Injectable } from '@nestjs/common';

@Injectable()
export class <%= publisher %> {
  async publish(_payload: { id: string }): Promise<void> {
    throw new Error('<%= publisher %>.publish is not implemented');
  }
}
