import { z } from 'zod';
export const BANNER = `// AUTO-GENERATED — do not edit manually.\n// Regenerate with: pnpm codegen\n`;
/**
 * Zod schema for external-sources.json entries.
 * SINGLE SOURCE OF TRUTH for external source structure.
 */
export const ExternalSourceSchema = z.object({
    name: z.string(),
    api: z.string(),
    domain: z.string(),
    type: z.enum(['query', 'stream', 'input']),
    command: z.string().optional(),
    schema_file: z.string(),
    output_file: z.string(),
    description: z.string().optional(),
    type_prefix: z.string()
});
/**
 * Array schema for the entire external-sources.json file.
 */
export const ExternalSourcesArraySchema = z.array(ExternalSourceSchema);
//# sourceMappingURL=types.js.map