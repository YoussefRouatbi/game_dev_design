import { CodeLanguage } from '../types';

export interface Token {
  type: 'plain' | 'kw' | 'ty' | 'fn' | 'num' | 'str' | 'com';
  value: string;
}

const KEYWORDS: Record<string, Set<string>> = {
  common: new Set([
    'if', 'else', 'for', 'while', 'return', 'const', 'let', 'var', 'function',
    'class', 'struct', 'new', 'true', 'false', 'null', 'nullptr', 'None',
    'public', 'private', 'static', 'void', 'auto', 'using', 'namespace',
    'def', 'func', 'export', 'import', 'from', 'and', 'or', 'not', 'in',
    'break', 'continue', 'switch', 'case', 'default', 'elif', 'pass', 'self',
    'this', 'extends', 'match', 'extends', 'typedef', 'sizeof', 'enum',
  ]),
};

const TYPES = new Set([
  'int', 'float', 'double', 'bool', 'char', 'string', 'String', 'void',
  'Vector2', 'Vector3', 'Vec2', 'Vec3', 'AABB', 'Entity', 'Component',
  'List', 'Array', 'Dictionary', 'Map', 'Set', 'size_t', 'uint32_t',
  'number', 'boolean', 'Rect2', 'Color', 'Node', 'Node2D', 'CharacterBody2D',
  'std', 'vector', 'unordered_map', 'priority_queue', 'Mathf', 'Math',
]);

export function tokenizeLine(line: string, lang: CodeLanguage): Token[] {
  const isHashComment = lang === 'python' || lang === 'gdscript';
  const tokens: Token[] = [];
  let i = 0;

  while (i < line.length) {
    // Line comment
    if (isHashComment && line[i] === '#') {
      tokens.push({ type: 'com', value: line.slice(i) });
      break;
    }
    if (!isHashComment && line[i] === '/' && line[i + 1] === '/') {
      tokens.push({ type: 'com', value: line.slice(i) });
      break;
    }

    // String
    if (line[i] === '"' || line[i] === "'" || line[i] === '`') {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\') j++;
        j++;
      }
      j = Math.min(j + 1, line.length);
      tokens.push({ type: 'str', value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Number
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[A-Za-z_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[0-9._xXa-fA-Ff]/.test(line[j])) j++;
      tokens.push({ type: 'num', value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Identifier / keyword / type / function
    if (/[A-Za-z_]/.test(line[i])) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (KEYWORDS.common.has(word)) {
        tokens.push({ type: 'kw', value: word });
      } else if (TYPES.has(word)) {
        tokens.push({ type: 'ty', value: word });
      } else if (line[j] === '(') {
        tokens.push({ type: 'fn', value: word });
      } else {
        tokens.push({ type: 'plain', value: word });
      }
      i = j;
      continue;
    }

    // Plain character
    tokens.push({ type: 'plain', value: line[i] });
    i++;
  }

  return tokens;
}
