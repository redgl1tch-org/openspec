export function assertGeneratorName(value: string, label = 'Name'): void {
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(value)) {
    throw new Error(`${label} "${value}" must use lowercase kebab-case (for example, customer-profile)`);
  }
}

export function classify(value: string): string {
  assertGeneratorName(value);
  return value
    .split('-')
    .filter(Boolean)
    .map(part => part[0].toUpperCase() + part.slice(1))
    .join('');
}

export function camel(value: string): string {
  const classified = classify(value);
  return classified[0].toLowerCase() + classified.slice(1);
}

export function moduleErrorType(moduleName: string): string {
  return `${classify(moduleName)}Error`;
}

export function unimplemented(symbol: string): string {
  return `throw new Error('${symbol} is not implemented');`;
}
