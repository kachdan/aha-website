/**
 * Squarespace styles plain tags, like a:visited and a:hover, more strongly than
 * a single class. So a visited .aha-btn turned Squarespace blue. This gives every
 * rule that names an .aha- class the weight of an id, :not(#aha), so Squarespace
 * can't win. All our rules move up together, so how they beat each other stays the same.
 */
const boost = (selector) => {
  // Base rules, and rules about the wrapper itself, stay low on purpose.
  if (/^\s*:(where|is)\(\.aha-/.test(selector)) return selector;
  // The first .aha- class that isn't inside parentheses.
  let depth = 0;
  for (let i = 0; i < selector.length; i += 1) {
    if (selector[i] === '(') depth += 1;
    else if (selector[i] === ')') depth -= 1;
    else if (depth === 0 && selector.startsWith('.aha-', i)) {
      const [name] = selector.slice(i).match(/^\.[\w-]+/);
      return `${selector.slice(0, i + name.length)}:not(#aha)${selector.slice(i + name.length)}`;
    }
  }
  return selector;
};

/** Splits on commas that aren't inside parentheses. */
const list = (text) => {
  const parts = [''];
  let depth = 0;
  for (const c of text) {
    if (c === '(') depth += 1;
    if (c === ')') depth -= 1;
    if (c === ',' && depth === 0) parts.push('');
    else parts[parts.length - 1] += c;
  }
  return parts;
};

export const strongCss = (css) =>
  css
    .split(/(\/\*[\s\S]*?\*\/)/)
    .map((part) => (part.startsWith('/*') ? part : part.replace(/[^{};]+(?=\{)/g, (head) => (head.includes('@') ? head : list(head).map(boost).join(',')))))
    .join('');
