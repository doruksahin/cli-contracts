/**
 * Recursively resolve $ref pointers within a JSON schema, inlining $defs.
 * Only handles local refs (#/$defs/...) which is all our schemas use.
 */
export declare function derefSchema(node: unknown, defs: Record<string, unknown>): unknown;
/**
 * Detect the discriminant property for a `oneOf` schema.
 * Checks explicit `discriminator.propertyName` first, then auto-detects
 * by looking for a shared property with `const` values across all variants.
 */
export declare function findDiscriminant(schema: Record<string, unknown>): string | null;
/**
 * Normalize a schema so the library's `parseSimpleDiscriminatedOneOf` accepts it:
 * - Adds `discriminator: { propertyName }` if auto-detected
 * - Ensures each variant's discriminant property has `type: "string"` (required by the library)
 * - Removes root-level `type: "object"` so `selectParser` reaches the discriminated branch
 *   (otherwise `its.an.object` matches first and routes to `parseObject`)
 * - Recurses into nested schemas
 */
export declare function normalizeDiscriminatedUnions(schema: unknown): unknown;
//# sourceMappingURL=zod-helpers.d.ts.map