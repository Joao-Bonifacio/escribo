export const generateSlug = (owner: string, name: string): string => {
  const randomSuffix = Math.random().toString(36).substring(2, 6)
  return `${owner}-${name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')}-${randomSuffix}`
}
