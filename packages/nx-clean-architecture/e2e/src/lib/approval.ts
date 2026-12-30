export function normalizeApprovedArtifact(filename: string, content: string): string {
  if (filename === 'tasks.md') {
    return content.replace(/^(\s*[-*+]\s+\[)[ xX](\])/gm, '$1 $2');
  }
  if (filename === 'verification.md') {
    return content.replace(/(^## Verification Results\s*$)[\s\S]*$/m, '$1\n<execution results>');
  }
  return content;
}
