export class <%= className %> {
  private constructor(readonly value: string) {}

  static create(_value: string): <%= className %> {
    throw new Error('<%= className %>.create is not implemented');
  }
}
