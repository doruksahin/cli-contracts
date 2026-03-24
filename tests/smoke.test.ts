/**
 * Smoke test — verifies all exports are accessible
 */
import {
  BANNER,
  ExternalSourceSchema,
  ExternalSourcesArraySchema,
  generateTypes,
  generateZodSchemas,
  generateFieldMetadata,
  generateEnumValues,
  makeNonRequiredNullable,
  prefixSchemaTypes,
  prefixAutoExtractedTypes,
  derefSchema,
  findDiscriminant,
  normalizeDiscriminatedUnions,
  type ExternalSource
} from '../src/index'

describe('Package exports', () => {
  it('should export BANNER constant', () => {
    expect(typeof BANNER).toBe('string')
    expect(BANNER).toContain('AUTO-GENERATED')
  })

  it('should export Zod schemas', () => {
    expect(ExternalSourceSchema).toBeDefined()
    expect(ExternalSourcesArraySchema).toBeDefined()
  })

  it('should export generators', () => {
    expect(typeof generateTypes).toBe('function')
    expect(typeof generateZodSchemas).toBe('function')
    expect(typeof generateFieldMetadata).toBe('function')
    expect(typeof generateEnumValues).toBe('function')
  })

  it('should export utilities', () => {
    expect(typeof makeNonRequiredNullable).toBe('function')
    expect(typeof prefixSchemaTypes).toBe('function')
    expect(typeof prefixAutoExtractedTypes).toBe('function')
    expect(typeof derefSchema).toBe('function')
    expect(typeof findDiscriminant).toBe('function')
    expect(typeof normalizeDiscriminatedUnions).toBe('function')
  })

  it('should validate ExternalSource', () => {
    const validSource: ExternalSource = {
      name: 'test-cli',
      api: 'test',
      domain: 'list',
      type: 'query',
      schema_file: 'test.schema.json',
      output_file: 'test.ts',
      type_prefix: 'Test'
    }

    const result = ExternalSourceSchema.safeParse(validSource)
    expect(result.success).toBe(true)
  })

  it('should reject invalid ExternalSource', () => {
    const invalidSource = {
      name: 'test-cli',
      // missing required fields
    }

    const result = ExternalSourceSchema.safeParse(invalidSource)
    expect(result.success).toBe(false)
  })
})
