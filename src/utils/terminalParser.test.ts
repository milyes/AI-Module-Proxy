import test from 'node:test';
import assert from 'node:assert/strict';
import {
  tokenizeCommandLine,
  parseCommandLine,
  getDefaultFiles,
} from './terminalParser';

test('tokenizeCommandLine handles basic spaces and quotes', () => {
  const tokens = tokenizeCommandLine('prompt "hello world" --model=gemini-helium');
  assert.deepEqual(tokens, ['prompt', 'hello world', '--model=gemini-helium']);

  const singleQuotes = tokenizeCommandLine("build html 'dark mode calculator' -v");
  assert.deepEqual(singleQuotes, ['build', 'html', 'dark mode calculator', '-v']);
});

test('parseCommandLine parses command, flags, and arguments', () => {
  const parsed = parseCommandLine('exec sh -c "echo testing" --timeout=5000');
  assert.ok(parsed);
  assert.equal(parsed.command, 'exec');
  assert.deepEqual(parsed.args, ['sh']);
  assert.equal(parsed.flags['c'], 'echo testing');
  assert.equal(parsed.flags['timeout'], '5000');
});

test('parseCommandLine handles pipes', () => {
  const parsed = parseCommandLine('cat /workspace/index.html | preview');
  assert.ok(parsed);
  assert.equal(parsed.command, 'cat');
  assert.deepEqual(parsed.args, ['/workspace/index.html']);
  assert.ok(parsed.pipeTo);
  assert.equal(parsed.pipeTo.command, 'preview');
});

test('getDefaultFiles provides initial workspace files', () => {
  const files = getDefaultFiles();
  assert.ok(files['/workspace/index.html']);
  assert.ok(files['/workspace/index.html'].content.includes('AI23N Web Preview'));
  assert.ok(files['/workspace/styles.css']);
  assert.ok(files['/scripts/build.sh']);
});
