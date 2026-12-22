const COPY_SUFFIX = ' (копия)';

export function recipeCopyName(name: string) {
  if (name.length + COPY_SUFFIX.length <= 255) {
    return `${name}${COPY_SUFFIX}`;
  }

  return `${name.slice(0, 255 - COPY_SUFFIX.length)}${COPY_SUFFIX}`;
}
