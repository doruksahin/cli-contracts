import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { BANNER } from '../types';
import { prefixSchemaTypes } from '../utils/prefix-schema';
/**
 * Resolve the title for a property, following $ref if needed.
 */
function resolveTitle(prop, defs) {
    if (prop.title)
        return prop.title;
    // Follow $ref
    if (prop.$ref) {
        const match = prop.$ref.match(/^#\/\$defs\/(.+)$/);
        if (match && defs[match[1]]) {
            return defs[match[1]].title;
        }
    }
    // Check anyOf for $ref (nullable pattern: [{$ref: ...}, {type: "null"}])
    if (prop.anyOf) {
        for (const variant of prop.anyOf) {
            if (variant.$ref) {
                const match = variant.$ref.match(/^#\/\$defs\/(.+)$/);
                if (match && defs[match[1]]) {
                    return defs[match[1]].title;
                }
            }
            if (variant.title)
                return variant.title;
        }
    }
    return undefined;
}
/**
 * Generate field metadata for a single $def that is an object with properties.
 */
function generateDefFields(defName, def, defs) {
    if (def.type !== 'object' || !def.properties)
        return undefined;
    const entries = [];
    for (const [key, prop] of Object.entries(def.properties)) {
        const title = resolveTitle(prop, defs);
        if (!title)
            continue;
        entries.push(`  ${key}: { title: '${title.replace(/'/g, "\\'")}' }`);
    }
    if (entries.length === 0)
        return undefined;
    return `export const ${defName}Fields = {\n${entries.join(',\n')}\n} as const satisfies Record<string, { title: string }>`;
}
export function generateFieldMetadata(sources, schemasDir) {
    const results = new Map();
    for (const source of sources) {
        const schemaPath = resolve(schemasDir, source.schema_file);
        if (!existsSync(schemaPath))
            continue;
        const rawSchema = JSON.parse(readFileSync(schemaPath, 'utf-8'));
        // Prefix $defs to avoid cross-API collisions
        const { schema } = prefixSchemaTypes(rawSchema, source.type_prefix);
        const defs = (schema.$defs ?? {});
        // Only generate if there are $defs with titled properties
        const blocks = [];
        for (const [defName, def] of Object.entries(defs)) {
            const block = generateDefFields(defName, def, defs);
            if (block)
                blocks.push(block);
        }
        if (blocks.length === 0)
            continue;
        const content = `${BANNER}\n${blocks.join('\n\n')}\n`;
        const metaFile = source.output_file.replace(/\.ts$/, '.field-meta.ts');
        results.set(metaFile, content);
    }
    return results;
}
//# sourceMappingURL=field-metadata.js.map