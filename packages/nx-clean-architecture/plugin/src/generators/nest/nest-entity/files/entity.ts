export class <%= className %> {
  private constructor(readonly id: string) {}

  static create(id: string): <%= className %> {
    return new <%= className %>(id);
  }
}
