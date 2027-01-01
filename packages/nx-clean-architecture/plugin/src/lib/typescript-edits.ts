import * as ts from 'typescript';

function parse(source: string, filePath: string): ts.SourceFile {
  const file = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const diagnostics = (file as ts.SourceFile & { parseDiagnostics: readonly ts.Diagnostic[] }).parseDiagnostics;
  if (diagnostics.length > 0) {
    const message = ts.flattenDiagnosticMessageText(diagnostics[0]!.messageText, '\n');
    throw new Error(`Cannot safely update ${filePath}: ${message}`);
  }
  return file;
}

function propertyName(name: ts.PropertyName | undefined): string | undefined {
  if (!name) return undefined;
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) return name.text;
  return undefined;
}

function insert(source: string, position: number, value: string): string {
  return `${source.slice(0, position)}${value}${source.slice(position)}`;
}

function lineIndent(source: string, position: number): string {
  const lineStart = source.lastIndexOf('\n', position - 1) + 1;
  return source.slice(lineStart, position).match(/^\s*/)?.[0] ?? '';
}

function eol(source: string): string {
  return source.includes('\r\n') ? '\r\n' : '\n';
}

function canonicalExpression(expression: string, filePath: string): string {
  const file = parse(`const __value = (${expression});`, filePath);
  const declaration = file.statements[0];
  if (!declaration || !ts.isVariableStatement(declaration)) {
    throw new Error(`Cannot safely parse generated expression for ${filePath}`);
  }
  const initializer = declaration.declarationList.declarations[0]?.initializer;
  if (!initializer) throw new Error(`Cannot safely parse generated expression for ${filePath}`);
  let unwrapped = initializer;
  while (ts.isParenthesizedExpression(unwrapped)) unwrapped = unwrapped.expression;
  return ts
    .createPrinter({ removeComments: true })
    .printNode(ts.EmitHint.Expression, unwrapped, file);
}

function appendArrayElement(
  source: string,
  file: ts.SourceFile,
  array: ts.ArrayLiteralExpression,
  expression: string,
  filePath: string
): string {
  const expected = canonicalExpression(expression, filePath);
  const printer = ts.createPrinter({ removeComments: true });
  if (
    array.elements.some(
      element => printer.printNode(ts.EmitHint.Expression, element, file) === expected
    )
  ) {
    return source;
  }

  const open = source.indexOf('[', array.getStart(file));
  const close = array.end - 1;
  if (open < 0 || close < open) throw new Error(`Cannot safely update array in ${filePath}`);

  const inner = source.slice(open + 1, close);
  const newline = eol(source);
  if (array.elements.length === 0) {
    if (inner.includes('//') || inner.includes('/*')) {
      throw new Error(`Cannot safely update commented empty array in ${filePath}`);
    }
    if (/\r?\n/.test(inner)) {
      const closeIndent = lineIndent(source, close);
      const itemIndent = `${closeIndent}  `;
      return `${source.slice(0, open + 1)}${newline}${itemIndent}${expression},${newline}${closeIndent}${source.slice(close)}`;
    }
    return insert(source, close, `${inner}${expression}`);
  }

  const last = array.elements[array.elements.length - 1];
  if (!last) return source;
  const afterLast = source.slice(last.end, close);
  if (afterLast.includes('//') || afterLast.includes('/*')) {
    throw new Error(`Cannot safely append to commented array in ${filePath}`);
  }

  const trailingWhitespace = inner.match(/\s*$/)?.[0] ?? '';
  const content = inner.slice(0, inner.length - trailingWhitespace.length);
  const hasTrailingComma = content.trimEnd().endsWith(',');
  if (/\r?\n/.test(inner)) {
    const first = array.elements[0];
    const closeIndent = lineIndent(source, close);
    const firstIndent = first ? lineIndent(source, first.getStart(file)) : '';
    const itemIndent = firstIndent || `${closeIndent}  `;
    const separator = hasTrailingComma ? '' : ',';
    const updated = `${content}${separator}${newline}${itemIndent}${expression},${trailingWhitespace}`;
    return `${source.slice(0, open + 1)}${updated}${source.slice(close)}`;
  }

  const separator = hasTrailingComma ? ' ' : ', ';
  return `${source.slice(0, open + 1)}${content}${separator}${expression}${trailingWhitespace}${source.slice(close)}`;
}

function appendObjectProperty(
  source: string,
  file: ts.SourceFile,
  object: ts.ObjectLiteralExpression,
  key: string,
  value: string,
  filePath: string
): string {
  const open = source.indexOf('{', object.getStart(file));
  const close = object.end - 1;
  if (open < 0 || close < open) throw new Error(`Cannot safely update object in ${filePath}`);

  const inner = source.slice(open + 1, close);
  if (object.properties.length === 0) {
    if (inner.includes('//') || inner.includes('/*')) {
      throw new Error(`Cannot safely update commented empty object in ${filePath}`);
    }
    if (/\r?\n/.test(inner)) {
      const closeIndent = lineIndent(source, close);
      return `${source.slice(0, open + 1)}${eol(source)}${closeIndent}  ${key}: ${value},${eol(source)}${closeIndent}${source.slice(close)}`;
    }
    return insert(source, close, `${inner}${key}: ${value}`);
  }

  const last = object.properties[object.properties.length - 1];
  if (!last) return source;
  const afterLast = source.slice(last.end, close);
  if (afterLast.includes('//') || afterLast.includes('/*')) {
    throw new Error(`Cannot safely append to commented object in ${filePath}`);
  }
  const trailingWhitespace = inner.match(/\s*$/)?.[0] ?? '';
  const content = inner.slice(0, inner.length - trailingWhitespace.length);
  const hasTrailingComma = content.trimEnd().endsWith(',');
  if (/\r?\n/.test(inner)) {
    const closeIndent = lineIndent(source, close);
    const firstIndent = lineIndent(source, object.properties[0]!.getStart(file));
    const propertyIndent = firstIndent || `${closeIndent}  `;
    const separator = hasTrailingComma ? '' : ',';
    return `${source.slice(0, open + 1)}${content}${separator}${eol(source)}${propertyIndent}${key}: ${value},${trailingWhitespace}${source.slice(close)}`;
  }
  return `${source.slice(0, open + 1)}${content}${hasTrailingComma ? ' ' : ', '}${key}: ${value}${trailingWhitespace}${source.slice(close)}`;
}

export function ensureNamedImport(
  source: string,
  symbol: string,
  moduleName: string,
  filePath: string
): string {
  const file = parse(source, filePath);
  const imports = file.statements.filter(ts.isImportDeclaration);
  for (const statement of imports) {
    if (!ts.isStringLiteral(statement.moduleSpecifier) || statement.moduleSpecifier.text !== moduleName) continue;
    const clause = statement.importClause;
    const bindings = clause?.namedBindings;
    if (bindings && ts.isNamedImports(bindings)) {
      if (clause.isTypeOnly) continue;
      const typeOnlySpecifier = bindings.elements.find(
        element => element.name.text === symbol && element.isTypeOnly
      );
      if (typeOnlySpecifier) {
        return (
          source.slice(0, typeOnlySpecifier.getStart(file)) +
          source.slice(typeOnlySpecifier.name.getStart(file), typeOnlySpecifier.end) +
          source.slice(typeOnlySpecifier.end)
        );
      }
      const alreadyImported = bindings.elements.some(element => {
        const localName = element.name.text;
        return (
          localName === symbol &&
          !element.isTypeOnly
        );
      });
      if (alreadyImported) return source;
      const openBrace = source.indexOf('{', bindings.getStart(file));
      const closeBrace = source.lastIndexOf('}', bindings.end);
      const bindingContents = source.slice(openBrace + 1, closeBrace);
      if (bindingContents.includes('//') || bindingContents.includes('/*')) {
        continue;
      }
      const position = bindings.elements.end;
      return insert(source, position, `${bindings.elements.length > 0 ? ', ' : ''}${symbol}`);
    }
    if (clause && !clause.isTypeOnly && clause.name && !bindings) {
      return insert(source, clause.name.end, `, { ${symbol} }`);
    }
  }

  const quotedModule = `'${moduleName.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
  const importLine = `import { ${symbol} } from ${quotedModule};`;
  const firstStatement = file.statements[0];
  const position = firstStatement?.getStart(file) ?? source.length;
  const prefix = position === 0 || source.slice(0, position).endsWith('\n') ? '' : eol(source);
  return insert(source, position, `${prefix}${importLine}${eol(source)}`);
}

function findDecoratorObject(
  file: ts.SourceFile,
  decoratorName: string,
  filePath: string
): ts.ObjectLiteralExpression {
  const matches: ts.ObjectLiteralExpression[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isClassDeclaration(node)) {
      const decorators = ts.canHaveDecorators(node) ? ts.getDecorators(node) : undefined;
      for (const decorator of decorators ?? []) {
        const expression = decorator.expression;
        if (
          ts.isCallExpression(expression) &&
          ts.isIdentifier(expression.expression) &&
          expression.expression.text === decoratorName &&
          expression.arguments[0] &&
          ts.isObjectLiteralExpression(expression.arguments[0])
        ) {
          matches.push(expression.arguments[0]);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  if (matches.length !== 1) {
    throw new Error(`Expected one @${decoratorName}({ ... }) in ${filePath}, found ${matches.length}`);
  }
  return matches[0]!;
}

export function appendDecoratorArrayElement(
  source: string,
  decoratorName: string,
  property: string,
  expression: string,
  filePath: string
): string {
  const file = parse(source, filePath);
  const object = findDecoratorObject(file, decoratorName, filePath);
  return appendObjectArrayProperty(source, file, object, property, expression, filePath);
}

function appendObjectArrayProperty(
  source: string,
  file: ts.SourceFile,
  object: ts.ObjectLiteralExpression,
  property: string,
  expression: string,
  filePath: string
): string {
  const matches = object.properties.filter(
    (member): member is ts.PropertyAssignment => ts.isPropertyAssignment(member) && propertyName(member.name) === property
  );
  if (matches.length > 1) throw new Error(`Multiple ${property} properties found in ${filePath}`);
  const assignment = matches[0];
  if (!assignment) {
    return appendObjectProperty(source, file, object, property, `[${expression}]`, filePath);
  }
  if (!ts.isArrayLiteralExpression(assignment.initializer)) {
    throw new Error(`Expected ${property} to be an array in ${filePath}`);
  }
  return appendArrayElement(source, file, assignment.initializer, expression, filePath);
}

export function ensureCallArgumentArrayProperty(
  source: string,
  calleeName: string,
  property: string,
  expression: string,
  filePath: string
): string {
  const file = parse(source, filePath);
  const objects: ts.ObjectLiteralExpression[] = [];
  const visit = (node: ts.Node): void => {
    if (
      (ts.isNewExpression(node) || ts.isCallExpression(node)) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === calleeName &&
      node.arguments?.[0] &&
      ts.isObjectLiteralExpression(node.arguments[0])
    ) {
      objects.push(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  if (objects.length !== 1) {
    throw new Error(`Expected one new ${calleeName}({ ... }) in ${filePath}, found ${objects.length}`);
  }
  return appendObjectArrayProperty(source, file, objects[0]!, property, expression, filePath);
}

function findVariableArray(file: ts.SourceFile, variableName: string, filePath: string): ts.ArrayLiteralExpression {
  const matches: ts.ArrayLiteralExpression[] = [];
  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (
        ts.isIdentifier(declaration.name) &&
        declaration.name.text === variableName &&
        declaration.initializer &&
        ts.isArrayLiteralExpression(declaration.initializer)
      ) {
        matches.push(declaration.initializer);
      }
    }
  }
  if (matches.length !== 1) {
    throw new Error(`Expected one ${variableName} array in ${filePath}, found ${matches.length}`);
  }
  return matches[0]!;
}

function objectHasStringProperty(
  element: ts.Expression,
  property: string,
  value: string
): boolean {
  if (!ts.isObjectLiteralExpression(element)) return false;
  return element.properties.some(member => {
    if (!ts.isPropertyAssignment(member) || propertyName(member.name) !== property) return false;
    const initializer = member.initializer;
    return ts.isStringLiteral(initializer) && initializer.text === value;
  });
}

export function arrayHasStringProperty(
  source: string,
  variableName: string,
  property: string,
  value: string,
  filePath: string
): boolean {
  const file = parse(source, filePath);
  const array = findVariableArray(file, variableName, filePath);
  return array.elements.some(element => objectHasStringProperty(element, property, value));
}

export function appendVariableArrayElement(
  source: string,
  variableName: string,
  expression: string,
  filePath: string
): string {
  const file = parse(source, filePath);
  const array = findVariableArray(file, variableName, filePath);
  return appendArrayElement(source, file, array, expression, filePath);
}

function insertArrayElementBefore(
  source: string,
  file: ts.SourceFile,
  array: ts.ArrayLiteralExpression,
  targetIndex: number,
  expression: string,
  filePath: string
): string {
  const expected = canonicalExpression(expression, filePath);
  const printer = ts.createPrinter({ removeComments: true });
  if (
    array.elements.some(
      element => printer.printNode(ts.EmitHint.Expression, element, file) === expected
    )
  ) {
    return source;
  }

  const open = source.indexOf('[', array.getStart(file));
  const close = array.end - 1;
  if (open < 0 || close < open) throw new Error(`Cannot safely update array in ${filePath}`);

  const target = array.elements[targetIndex];
  if (!target) throw new Error(`Cannot find route to insert before in ${filePath}`);
  const previous = targetIndex > 0 ? array.elements[targetIndex - 1] : undefined;
  const targetStart = target.getStart(file);
  const insertionStart = previous ? previous.end : open + 1;
  const between = source.slice(insertionStart, targetStart);
  if (between.includes('//') || between.includes('/*')) {
    throw new Error(`Cannot safely insert into commented array in ${filePath}`);
  }
  const missingComma = previous !== undefined && !between.includes(',');
  const newline = eol(source);
  const inner = source.slice(open + 1, close);

  if (/\r?\n/.test(inner)) {
    const lineStart = source.lastIndexOf('\n', targetStart - 1) + 1;
    const beforeOnLine = source.slice(lineStart, targetStart);
    if (/^\s*$/.test(beforeOnLine)) {
      let updated = source;
      let insertAt = lineStart;
      if (missingComma) {
        updated = insert(updated, previous.end, ',');
        insertAt += 1;
      }
      return insert(updated, insertAt, `${beforeOnLine}${expression},${newline}`);
    }
  }

  let updated = source;
  let insertAt = targetStart;
  if (missingComma) {
    updated = insert(updated, previous.end, ',');
    insertAt += 1;
  }
  return insert(updated, insertAt, `${expression}, `);
}

export function insertVariableArrayElementBefore(
  source: string,
  variableName: string,
  property: string,
  value: string,
  expression: string,
  filePath: string
): string {
  const file = parse(source, filePath);
  const array = findVariableArray(file, variableName, filePath);
  const targetIndex = array.elements.findIndex(element =>
    objectHasStringProperty(element, property, value)
  );
  if (targetIndex === -1) {
    return appendArrayElement(source, file, array, expression, filePath);
  }
  return insertArrayElementBefore(source, file, array, targetIndex, expression, filePath);
}

export function appendCallArrayElement(
  source: string,
  callName: string,
  expression: string,
  filePath: string
): string {
  const file = parse(source, filePath);
  const arrays: ts.ArrayLiteralExpression[] = [];
  const visit = (node: ts.Node): void => {
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === callName &&
      node.arguments[0] &&
      ts.isArrayLiteralExpression(node.arguments[0])
    ) {
      arrays.push(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  if (arrays.length !== 1) {
    throw new Error(`Expected one ${callName}([...]) call in ${filePath}, found ${arrays.length}`);
  }
  return appendArrayElement(source, file, arrays[0]!, expression, filePath);
}

export function ensureClassMember(
  source: string,
  className: string,
  memberName: string,
  memberText: string,
  filePath: string
): string {
  const file = parse(source, filePath);
  const classes: ts.ClassDeclaration[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isClassDeclaration(node) && node.name?.text === className) {
      classes.push(node);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  if (classes.length !== 1) {
    throw new Error(`Expected one class ${className} in ${filePath}, found ${classes.length}`);
  }
  const declaration = classes[0]!;
  const alreadyExists = declaration.members.some(member => {
    if (
      (ts.isPropertyDeclaration(member) ||
        ts.isMethodDeclaration(member) ||
        ts.isGetAccessorDeclaration(member) ||
        ts.isSetAccessorDeclaration(member)) &&
      member.name &&
      propertyName(member.name) === memberName
    ) {
      return true;
    }
    return false;
  });
  if (alreadyExists) return source;

  const closeBrace = source.lastIndexOf('}', declaration.getEnd());
  if (closeBrace < 0) throw new Error(`Cannot find class body end for ${className} in ${filePath}`);
  const newline = eol(source);
  const closeLineStart = source.lastIndexOf('\n', closeBrace - 1) + 1;
  const beforeCloseOnLine = source.slice(closeLineStart, closeBrace);
  if (beforeCloseOnLine.trim() !== '') {
    return insert(source, closeBrace, ` ${memberText.trim()} `);
  }
  const firstMember = declaration.members[0];
  const closeIndent = lineIndent(source, closeBrace);
  const memberIndent = firstMember ? lineIndent(source, firstMember.getStart(file)) : `${closeIndent}  `;
  const indented = memberText
    .split('\n')
    .map(line => (line.length > 0 ? `${memberIndent}${line}` : ''))
    .join(newline);
  const prefix = source.slice(0, closeLineStart);
  const needsNewline = prefix.length > 0 && !prefix.endsWith('\n');
  return `${prefix}${needsNewline ? newline : ''}${indented}${newline}${source.slice(closeLineStart)}`;
}
