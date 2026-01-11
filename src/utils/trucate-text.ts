export function truncateText(
  text: string,
  options: { maxLength: number; lang?: string }
) {
  if (text.length <= options.maxLength) return text;

  const segmenter = new Intl.Segmenter(options.lang ?? 'en', {
    granularity: 'word',
  });
  const words = Array.from(
    segmenter.segment(text),
    (segment) => segment.segment
  );

  let truncated = '';
  for (const word of words) {
    if ((truncated + word).length > options.maxLength) break;
    truncated += word;
  }

  return truncated.trim() + '...';
}

export function truncateTextAbruptly(text: string, maxLength: number) {
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}
