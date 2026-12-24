export class <%= className %> {
  private constructor(readonly id: string) {}

  static create(_id: string): <%= className %> {
    throw new Error('<%= className %>.create is not implemented');
  }
}
