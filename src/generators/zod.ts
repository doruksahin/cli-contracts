import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'
import { jsonSchemaToZod } from 'json-schema-to-zod'
import { BANNER, type ExternalSource } from '../types'
import { makeNonRequiredNullable } from '../utils/schema-transforms'
import { prefixSchemaTypes } from '../utils/prefix-schema'
import { derefSchema, normalizeDiscriminatedUnions } from '../utils/zod-helpers'

export async function generateZodSchemas(
  sources: ExternalSource[],
  schemasDir: string
): Promise<Map<string, string>> {
  const results = new Map<string, string>()

  for (const source of sources) {
    const schemaPath = resolve(schemasDir, source.schema_file)
    if (!existsSync(schemaPath)) {
      throw new Error(`Schema not found: ${schemaPath}\nRun: pnpm codegen --update-schemas`)
    }

    const rawSchema = JSON.parse(readFileSync(schemaPath, 'utf-8'))

    // Prefix $defs and root title to avoid cross-API collisions
    const { schema } = prefixSchemaTypes(rawSchema, source.type_prefix)

    const defs = (schema.$defs ?? {}) as Record<string, unknown>
    const derefRoot = derefSchema(schema, defs) as Record<string, unknown>
    const dereffed = normalizeDiscriminatedUnions(
      source.type === 'input' ? derefRoot : makeNonRequiredNullable(derefRoot)
    ) as Record<string, unknown>

    const rootName = schema.title || source.name
    let zodCode = jsonSchemaToZod(dereffed, {
      module: 'esm',
      name: `${rootName}Schema`,
      type: true
    })

    // Also generate schemas for each $def so they can be used independently
    for (const [defName, defSchema] of Object.entries(defs)) {
      const derefDef = derefSchema(defSchema, defs) as Record<string, unknown>
      const dereffedDef = normalizeDiscriminatedUnions(
        source.type === 'input' ? derefDef : makeNonRequiredNullable(derefDef)
      ) as Record<string, unknown>
      const defCode = jsonSchemaToZod(dereffedDef, {
        module: 'esm',
        name: `${defName}Schema`,
        type: true
      })
      // Extract just the schema and type lines (skip the duplicate import)
      const lines = defCode.split('\n').filter((l) => !l.startsWith('import '))
      zodCode += '\n' + lines.join('\n')
    }

    // Fix Zod v4 compatibility: z.record(z.any()) -> z.record(z.string(), z.any())
    // json-schema-to-zod@2.7.0 generates v3 syntax, but we use Zod v4
    zodCode = zodCode.replace(/z\.record\(z\.any\(\)\)/g, 'z.record(z.string(), z.any())')

    const content = `${BANNER}\n${zodCode}\n`
    const zodFile = source.output_file.replace(/\.ts$/, '.zod.ts')
    results.set(zodFile, content)
  }

  return results
}
