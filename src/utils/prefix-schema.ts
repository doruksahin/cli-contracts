/**
 * Prefix utilities for resolving cross-API type name collisions.
 *
 * Two mechanisms:
 * 1. prefixSchemaTypes — renames $defs keys + root title in a JSON schema clone
 * 2. prefixAutoExtractedTypes — post-processes TypeScript output for inline enum types
 */

interface PrefixResult {
  schema: Record<string, unknown>
  renamedDefs: Map<string, string>
}

/** Returns true if name already contains the prefix (case-sensitive). */
function alreadyPrefixed(name: string, prefix: string): boolean {
  return name.includes(prefix)
}

/**
 * Deep-traverse an object and update all $ref pointers using a rename map.
 */
function updateRefs(node: unknown, renameMap: Map<string, string>): unknown {
  if (node === null || typeof node !== 'object') return node
  if (Array.isArray(node)) return node.map((item) => updateRefs(item, renameMap))

  const obj = node as Record<string, unknown>
  const result: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(obj)) {
    if (key === '$ref' && typeof value === 'string') {
      const match = value.match(/^#\/\$defs\/(.+)$/)
      if (match && renameMap.has(match[1])) {
        result[key] = `#/$defs/${renameMap.get(match[1])}`
        continue
      }
    }
    result[key] = updateRefs(value, renameMap)
  }

  return result
}

/**
 * Rename $defs keys and root title in a deep-cloned schema.
 * Skip names that already contain the prefix.
 */
export function prefixSchemaTypes(schema: Record<string, unknown>, prefix: string): PrefixResult {
  const clone = JSON.parse(JSON.stringify(schema)) as Record<string, unknown>
  const renamedDefs = new Map<string, string>()

  // Prefix root title if it doesn't contain the prefix
  if (typeof clone.title === 'string' && !alreadyPrefixed(clone.title, prefix)) {
    clone.title = `${prefix}${clone.title}`
  }

  // Rename $defs keys
  if (clone.$defs && typeof clone.$defs === 'object') {
    const oldDefs = clone.$defs as Record<string, unknown>
    const newDefs: Record<string, unknown> = {}

    for (const [name, def] of Object.entries(oldDefs)) {
      const defObj = def as Record<string, unknown>
      if (alreadyPrefixed(name, prefix)) {
        newDefs[name] = def
        renamedDefs.set(name, name) // identity mapping for tracking
      } else {
        const newName = `${prefix}${name}`
        // Also rename the title property inside the $def (json-schema-to-typescript
        // uses title, not the key, for interface names)
        if (typeof defObj.title === 'string' && !alreadyPrefixed(defObj.title, prefix)) {
          defObj.title = `${prefix}${defObj.title}`
        }
        newDefs[newName] = def
        renamedDefs.set(name, newName)
      }
    }

    clone.$defs = newDefs
  }

  // Build rename map (only entries that actually changed)
  const refMap = new Map<string, string>()
  for (const [oldName, newName] of renamedDefs) {
    if (oldName !== newName) {
      refMap.set(oldName, newName)
    }
  }

  // Update all $ref pointers throughout the schema
  if (refMap.size > 0) {
    const updated = updateRefs(clone, refMap) as Record<string, unknown>
    Object.assign(clone, updated)
  }

  return { schema: clone, renamedDefs }
}

/**
 * Post-process TypeScript output to prefix auto-extracted enum type aliases.
 *
 * json-schema-to-typescript extracts inline enum properties into top-level
 * type aliases (e.g., `status` property → `export type Status`). These aren't
 * in $defs, so they need post-processing.
 *
 * @param typescript - Generated TypeScript source
 * @param prefix - Prefix to prepend
 * @param knownNames - Set of names that are already handled (root title + $defs keys after renaming)
 */
export function prefixAutoExtractedTypes(
  typescript: string,
  prefix: string,
  knownNames: Set<string>
): string {
  let result = typescript

  // Find `export type X = "..." | "..." | ...;` declarations
  const typePattern = /^export type (\w+) = (.+);$/gm
  const renameMap = new Map<string, string>()

  let match: RegExpExecArray | null
  while ((match = typePattern.exec(typescript)) !== null) {
    const [, name, rhs] = match
    // Only process string literal unions (enum-like types)
    if (!rhs.includes('"')) continue
    // Skip if already known (from $defs or root title)
    if (knownNames.has(name)) continue
    // Skip if already contains prefix
    if (alreadyPrefixed(name, prefix)) continue

    renameMap.set(name, `${prefix}${name}`)
  }

  // Apply renames: declarations and references
  for (const [oldName, newName] of renameMap) {
    // Use word boundary to avoid partial matches
    result = result.replace(new RegExp(`\\b${oldName}\\b`, 'g'), newName)
  }

  return result
}
