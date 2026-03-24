/**
 * Make non-required properties nullable in a JSON Schema object.
 *
 * Python's json.dumps serializes None as null — it never omits keys.
 * JSON Schema "optional" (not in required) generates types that accept undefined
 * but reject null. This causes every Python CLI event with null fields to fail
 * validation at runtime.
 *
 * Fix: rewrite non-required properties from {type: T} to {anyOf: [{type: T}, {type: null}]}
 * so codegen produces nullable + optional types.
 */
export function makeNonRequiredNullable(schema: Record<string, unknown>): Record<string, unknown> {
  if (schema.type !== 'object' || !schema.properties) return schema

  const required = new Set((schema.required as string[]) ?? [])
  const props = schema.properties as Record<string, Record<string, unknown>>
  const patched: Record<string, unknown> = {}

  for (const [key, prop] of Object.entries(props)) {
    if (required.has(key)) {
      patched[key] = prop
      continue
    }
    // Already has anyOf/oneOf with null — skip
    const variants = (prop.anyOf ?? prop.oneOf) as unknown[] | undefined
    if (variants?.some((v: unknown) => (v as Record<string, unknown>).type === 'null')) {
      patched[key] = prop
      continue
    }
    // Wrap in anyOf with null
    patched[key] = { anyOf: [prop, { type: 'null' }] }
  }

  return { ...schema, properties: patched }
}
