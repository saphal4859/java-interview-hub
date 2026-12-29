export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function makeConceptId(trackId: string, groupName: string, title: string): string {
  return `${slugify(trackId)}.${slugify(groupName)}.${slugify(title)}`;
}
