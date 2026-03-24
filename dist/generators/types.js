import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { compile } from 'json-schema-to-typescript';
import { BANNER } from '../types';
import { makeNonRequiredNullable } from '../utils/schema-transforms';
import { prefixSchemaTypes, prefixAutoExtractedTypes } from '../utils/prefix-schema';
export async function generateTypes(sources, schemasDir) {
    const results = new Map();
    for (const source of sources) {
        const schemaPath = resolve(schemasDir, source.schema_file);
        if (!existsSync(schemaPath)) {
            throw new Error(`Schema not found: ${schemaPath}\nRun: pnpm codegen --update-schemas`);
        }
        const rawSchema = JSON.parse(readFileSync(schemaPath, 'utf-8'));
        // Prefix $defs and root title to avoid cross-API collisions
        const { schema: prefixedSchema, renamedDefs } = prefixSchemaTypes(rawSchema, source.type_prefix);
        // Apply nullable transform to root and all $defs (output schemas only).
        // Input schemas describe caller-provided data — optional means undefined, not null.
        const schema = source.type === 'input' ? prefixedSchema : makeNonRequiredNullable(prefixedSchema);
        if (source.type !== 'input' && schema.$defs) {
            const defs = schema.$defs;
            for (const [key, def] of Object.entries(defs)) {
                defs[key] = makeNonRequiredNullable(def);
            }
        }
        const ts = await compile(schema, (schema.title || source.name), {
            bannerComment: '',
            additionalProperties: false,
            strictIndexSignatures: true,
            ignoreMinAndMaxItems: true
        });
        // Collect trivial type aliases (e.g. `export type Title = string;`)
        // and inline them into interface fields for cleaner output
        const trivialAliases = new Map();
        const lines = ts.split('\n');
        for (const line of lines) {
            if (!line.startsWith('export type '))
                continue;
            const match = line.match(/^export type (\w+)\s*=\s*(.+);$/);
            if (!match)
                continue;
            const [, name, rhs] = match;
            if (rhs === 'string' || rhs === 'number' || rhs === 'boolean') {
                trivialAliases.set(name, rhs);
            }
            else if (rhs === 'string[]' || rhs === 'number[]') {
                trivialAliases.set(name, rhs);
            }
        }
        // Find which trivial aliases are referenced by other type exports
        const referencedAliases = new Set();
        for (const line of lines) {
            if (!line.startsWith('export type '))
                continue;
            for (const [alias] of trivialAliases) {
                // Check if this alias is referenced in another type definition
                // Match references like `AliasName |`, `| AliasName`, `AliasName;`
                if (line.includes(` ${alias} |`) ||
                    line.includes(`| ${alias}`) ||
                    line.includes(` ${alias};`)) {
                    // Extract the type name being defined
                    const match = line.match(/^export type (\w+)\s*=/);
                    if (match && match[1] !== alias) {
                        // This alias is referenced by another type, keep it
                        referencedAliases.add(alias);
                    }
                }
            }
        }
        // Remove only trivial aliases that are NOT referenced by other types
        let cleaned = lines
            .filter((line) => {
            if (!line.startsWith('export type '))
                return true;
            const match = line.match(/^export type (\w+)\s*=/);
            return match ? !trivialAliases.has(match[1]) || referencedAliases.has(match[1]) : true;
        })
            .join('\n');
        // Replace references to trivial aliases (but not the ones we're keeping)
        for (const [alias, replacement] of trivialAliases) {
            if (referencedAliases.has(alias))
                continue; // Skip aliases we're keeping
            // Match `: AliasName` (end of line or before ;) and `AliasName[]`
            cleaned = cleaned.replace(new RegExp(`:\\s*${alias}\\b`, 'g'), `: ${replacement}`);
            cleaned = cleaned.replace(new RegExp(`\\b${alias}\\[\\]`, 'g'), `${replacement}[]`);
        }
        // Build set of known names (root title + all $defs keys after renaming)
        const knownNames = new Set();
        if (typeof schema.title === 'string')
            knownNames.add(schema.title);
        for (const newName of renamedDefs.values()) {
            knownNames.add(newName);
        }
        // Prefix auto-extracted enum types (inline enums not in $defs)
        cleaned = prefixAutoExtractedTypes(cleaned, source.type_prefix, knownNames);
        cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
        const content = `${BANNER}\n${cleaned}`;
        results.set(source.output_file, content);
    }
    return results;
}
//# sourceMappingURL=types.js.map