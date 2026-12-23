import { catalog, fallbackSource, fallbackTools, tools, type CatalogItem } from '@/data/catalog'
import type { Permission, SourceGrant, ToolPolicy } from '@/data/types'

/** How a source's scope is set: by type of record, or by picking channels, folders and pages. */
export type ScopeMode = 'type' | 'custom'

/** Custom picks for one source, keyed by `itemKey`. */
export type ItemAccess = Record<string, Permission>

/** The whole source, including what's added to it later. */
export const ALL = '*'
const SEP = ' / '

export const grantKey = (sourceId: string, type: string) => `${sourceId}/${type}`
// Paths hold slashes, so items use a separator names don't contain.
export const itemKey = (sourceId: string, path: string) => `${sourceId}|${path}`
export const parseItemKey = (key: string) => {
  const [sourceId, path] = key.split('|')
  return { sourceId, path }
}

export const sourceOf = (sourceId: string) => catalog[sourceId] ?? fallbackSource

/** What a grant covers, as a person reads it. */
export const grantLabel = (g: SourceGrant) => (g.item === ALL ? `All ${sourceOf(g.sourceId).noun}` : g.item ?? g.type ?? '')

export function itemsFromGrants(grants: SourceGrant[]): ItemAccess {
  return Object.fromEntries(grants.filter((g) => g.item).map((g) => [itemKey(g.sourceId, g.item!), g.permission]))
}

export function accessFromGrants(grants: SourceGrant[]): Record<string, Permission> {
  return Object.fromEntries(grants.filter((g) => g.type && !g.item).map((g) => [grantKey(g.sourceId, g.type!), g.permission]))
}

/** Grants a source gets from its custom picks. */
export function itemGrants(source: { id: string; name: string }, items: ItemAccess): SourceGrant[] {
  return Object.entries(items).flatMap(([key, permission]) => {
    const { sourceId, path } = parseItemKey(key)
    return sourceId === source.id ? [{ sourceId, sourceName: source.name, item: path, permission }] : []
  })
}

/** Grants a source gets by type. */
export function typeGrants(source: { id: string; name: string }, access: Record<string, Permission>): SourceGrant[] {
  return sourceOf(source.id).types.flatMap((t) => {
    const permission = access[grantKey(source.id, t.name)]
    return permission ? [{ sourceId: source.id, sourceName: source.name, type: t.name, permission }] : []
  })
}

/** Sources an edited scope already picked items in start on Custom. */
export function initialModes(grants: SourceGrant[]): Record<string, ScopeMode> {
  return Object.fromEntries(grants.filter((g) => g.item).map((g) => [g.sourceId, 'custom' as const]))
}

export const joinPath = (parent: string | undefined, name: string) => (parent ? `${parent}${SEP}${name}` : name)

/** The picked ancestor (or the whole source) that already covers `path`. */
export function coveringPick(items: ItemAccess, sourceId: string, path: string) {
  if (items[itemKey(sourceId, ALL)]) return ALL
  const parts = path.split(SEP)
  for (let i = 1; i < parts.length; i++) {
    const ancestor = parts.slice(0, i).join(SEP)
    if (items[itemKey(sourceId, ancestor)]) return ancestor
  }
  return undefined
}

/**
 * Takes `path` out of a pick that covers it: the covering pick is replaced by its
 * other children, level by level, so everything else keeps its access.
 */
export function excludeItem(items: ItemAccess, sourceId: string, tree: CatalogItem[], path: string): ItemAccess {
  const cover = coveringPick(items, sourceId, path)
  if (!cover) return items
  const key = (p: string) => itemKey(sourceId, p)
  const permission = items[key(cover)]
  const next = { ...items }
  delete next[key(cover)]

  const parts = path.split(SEP)
  let level = tree
  let parent: string | undefined
  // Start splitting below the covering pick.
  const start = cover === ALL ? 0 : cover.split(SEP).length
  for (let i = 0; i < start; i++) {
    const node = level.find((n) => n.name === parts[i])
    parent = joinPath(parent, parts[i])
    level = node?.children ?? []
  }
  for (let i = start; i < parts.length; i++) {
    for (const sibling of level) if (sibling.name !== parts[i]) next[key(joinPath(parent, sibling.name))] = permission
    const node = level.find((n) => n.name === parts[i])
    parent = joinPath(parent, parts[i])
    level = node?.children ?? []
  }
  return next
}

/** Removes every pick at or below `path`, or in the whole source when `path` is ALL. */
export function clearBelow(items: ItemAccess, sourceId: string, path: string): ItemAccess {
  const prefix = itemKey(sourceId, '')
  return Object.fromEntries(
    Object.entries(items).filter(([k]) => {
      if (!k.startsWith(prefix)) return true
      const p = k.slice(prefix.length)
      return !(path === ALL || p === path || p.startsWith(path + SEP))
    }),
  )
}

export const countPicks = (items: ItemAccess, sourceId: string) =>
  Object.keys(items).filter((k) => parseItemKey(k).sourceId === sourceId).length

export const toolsOf = (sourceId: string) => tools[sourceId] ?? fallbackTools
export const toolKey = (sourceId: string, name: string) => `${sourceId}:${name}`
/** A new source's read tools are always allowed; its write tools need approval. */
export const defaultTools = (sourceId: string): Record<string, ToolPolicy> =>
  Object.fromEntries(toolsOf(sourceId).map((t) => [toolKey(sourceId, t.name), t.kind === 'read' ? 'allow' : 'ask']))

/** `search_messages` → "Search messages". */
export const toolTitle = (name: string) => name.charAt(0).toUpperCase() + name.slice(1).replace(/_/g, ' ')

export const policyLabels: Record<ToolPolicy, string> = { allow: 'Always allow', ask: 'Needs approval', block: 'Never allow' }
