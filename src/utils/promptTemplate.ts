/**
 * AI23N Prompt Interpolator & HTML Extractor Utilities
 */

export interface PromptInterpolationResult {
  result: string;
  missingVariables: string[];
  interpolatedCount: number;
}

/**
 * Replaces {{variableName}} in a template with values from variables record.
 */
export function interpolatePromptTemplate(
  template: string,
  variables: Record<string, string>
): PromptInterpolationResult {
  const missingVariables: string[] = [];
  let interpolatedCount = 0;

  const result = template.replace(/\{\{\s*([a-zA-Z0-9_-]+)\s*\}\}/g, (match, varName) => {
    if (varName in variables && variables[varName] !== undefined) {
      interpolatedCount++;
      return variables[varName];
    } else {
      missingVariables.push(varName);
      return match;
    }
  });

  return {
    result,
    missingVariables,
    interpolatedCount,
  };
}

/**
 * Extracts and cleans HTML code from AI model output.
 * Handles markdown code fences (```html ... ``` or ``` ... ```) as well as raw HTML.
 */
export function extractHtmlFromOutput(rawText: string, fallbackTitle = 'AI23N Webapp'): {
  html: string;
  title: string;
  isComplete: boolean;
} {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      html: '',
      title: fallbackTitle,
      isComplete: false,
    };
  }

  // Check for ```html code block
  const htmlFenceRegex = /```(?:html|xml)?\s*\n?([\s\S]*?)```/i;
  const match = trimmed.match(htmlFenceRegex);

  let candidate = match && match[1] ? match[1].trim() : trimmed;

  // Check if title tag is present
  const titleMatch = candidate.match(/<title>([^<]*)<\/title>/i);
  const detectedTitle = titleMatch && titleMatch[1] ? titleMatch[1].trim() : fallbackTitle;

  const hasDoctype = candidate.toLowerCase().includes('<!doctype html');
  const hasHtmlTag = candidate.toLowerCase().includes('<html') && candidate.toLowerCase().includes('</html>');

  if (hasDoctype || hasHtmlTag) {
    return {
      html: candidate,
      title: detectedTitle,
      isComplete: true,
    };
  }

  // Wrap partial HTML / snippet into a complete HTML document
  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${detectedTitle}</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-zinc-950 text-zinc-100 min-h-screen p-6 flex flex-col items-center justify-center font-sans">
  <div class="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-2xl">
    <h1 class="text-xl font-bold text-emerald-400 mb-4">${detectedTitle}</h1>
    <div class="content-wrapper">
      ${candidate}
    </div>
  </div>
</body>
</html>`;

  return {
    html: fullHtml,
    title: detectedTitle,
    isComplete: false,
  };
}

/**
 * Estimate token count based on typical character-to-token ratio (~4 chars per token)
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
}
