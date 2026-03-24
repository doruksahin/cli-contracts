/**
 * Prefix utilities for resolving cross-API type name collisions.
 *
 * Two mechanisms:
 * 1. prefixSchemaTypes — renames $defs keys + root title in a JSON schema clone
 * 2. prefixAutoExtractedTypes — post-processes TypeScript output for inline enum types
 */
interface PrefixResult {
    schema: Record<string, unknown>;
    renamedDefs: Map<string, string>;
}
/**
 * Rename $defs keys and root title in a deep-cloned schema.
 * Skip names that already contain the prefix.
 */
export declare function prefixSchemaTypes(schema: Record<string, unknown>, prefix: string): PrefixResult;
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
export declare function prefixAutoExtractedTypes(typescript: string, prefix: string, knownNames: Set<string>): string;
export {};
//# sourceMappingURL=prefix-schema.d.ts.map