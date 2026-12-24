export function classify(value: string): string {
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
