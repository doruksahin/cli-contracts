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
export declare function makeNonRequiredNullable(schema: Record<string, unknown>): Record<string, unknown>;
//# sourceMappingURL=schema-transforms.d.ts.map