import { z } from 'zod';
export declare const BANNER = "// AUTO-GENERATED \u2014 do not edit manually.\n// Regenerate with: pnpm codegen\n";
/**
 * Zod schema for external-sources.json entries.
 * SINGLE SOURCE OF TRUTH for external source structure.
 */
export declare const ExternalSourceSchema: z.ZodObject<{
    name: z.ZodString;
    api: z.ZodString;
    domain: z.ZodString;
    type: z.ZodEnum<["query", "stream", "input"]>;
    command: z.ZodOptional<z.ZodString>;
    schema_file: z.ZodString;
    output_file: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    type_prefix: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    api: string;
    domain: string;
    type: "query" | "stream" | "input";
    schema_file: string;
    output_file: string;
    type_prefix: string;
    command?: string | undefined;
    description?: string | undefined;
}, {
    name: string;
    api: string;
    domain: string;
    type: "query" | "stream" | "input";
    schema_file: string;
    output_file: string;
    type_prefix: string;
    command?: string | undefined;
    description?: string | undefined;
}>;
/**
 * TypeScript type derived from Zod schema.
 * DO NOT manually sync this with the schema — use z.infer.
 */
export type ExternalSource = z.infer<typeof ExternalSourceSchema>;
/**
 * Array schema for the entire external-sources.json file.
 */
export declare const ExternalSourcesArraySchema: z.ZodArray<z.ZodObject<{
    name: z.ZodString;
    api: z.ZodString;
    domain: z.ZodString;
    type: z.ZodEnum<["query", "stream", "input"]>;
    command: z.ZodOptional<z.ZodString>;
    schema_file: z.ZodString;
    output_file: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    type_prefix: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    api: string;
    domain: string;
    type: "query" | "stream" | "input";
    schema_file: string;
    output_file: string;
    type_prefix: string;
    command?: string | undefined;
    description?: string | undefined;
}, {
    name: string;
    api: string;
    domain: string;
    type: "query" | "stream" | "input";
    schema_file: string;
    output_file: string;
    type_prefix: string;
    command?: string | undefined;
    description?: string | undefined;
}>, "many">;
//# sourceMappingURL=types.d.ts.map