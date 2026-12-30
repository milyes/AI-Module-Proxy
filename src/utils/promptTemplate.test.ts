import test from 'node:test';
import assert from 'node:assert/strict';
import {
  interpolatePromptTemplate,
  extractHtmlFromOutput,
  estimateTokens,
} from './promptTemplate';

test('interpolatePromptTemplate substitutes variables correctly', () => {
  const template = 'Generate a {{framework}} app for {{useCase}} with {{theme}} theme.';
  const vars = {
    framework: 'React',
    useCase: 'portfolio',
    theme: 'dark cyberpunk',
  };

  const { result, missingVariables, interpolatedCount } = interpolatePromptTemplate(template, vars);
  assert.equal(result, 'Generate a React app for portfolio with dark cyberpunk theme.');
  assert.equal(missingVariables.length, 0);
  assert.equal(interpolatedCount, 3);
});

test('interpolatePromptTemplate reports missing variables', () => {
  const template = 'Hello {{name}}, welcome to {{service}}!';
  const vars = { name: 'DevUser' };

  const { result, missingVariables, interpolatedCount } = interpolatePromptTemplate(template, vars);
  assert.equal(result, 'Hello DevUser, welcome to {{service}}!');
  assert.deepEqual(missingVariables, ['service']);
  assert.equal(interpolatedCount, 1);
});

test('extractHtmlFromOutput handles markdown fenced blocks', () => {
  const raw = `Here is the code:
\`\`\`html
<!DOCTYPE html>
<html>
<head><title>Dashboard</title></head>
<body><h1>Hello World</h1></body>
</html>
\`\`\`
Hope this helps!`;

  const { html, title, isComplete } = extractHtmlFromOutput(raw);
  assert.ok(html.includes('<!DOCTYPE html>'));
  assert.ok(html.includes('<h1>Hello World</h1>'));
  assert.equal(title, 'Dashboard');
  assert.equal(isComplete, true);
});

test('estimateTokens calculates approximate token size', () => {
  assert.equal(estimateTokens(''), 0);
  assert.equal(estimateTokens('1234'), 1);
  assert.equal(estimateTokens('12345678'), 2);
});
