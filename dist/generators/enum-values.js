import { BANNER } from '../types';
/**
 * Parse generated TypeScript to find union types of string literals.
 *
 * Detects patterns like:
 *   export type Status = "draft" | "in_progress" | "approved";
 *
 * Returns array of { name, values } for each detected enum.
 */
function parseEnumTypes(typescript) {
    const enums = [];
    const lines = typescript.split('\n');
    for (const line of lines) {
        // Match: export type Name = "value1" | "value2" | ...;
        const match = line.match(/^export type (\w+) = (.+);$/);
        if (!match)
            continue;
        const [, typeName, typeDefinition] = match;
        // Check if it's a union of string literals (with optional null)
        // Pattern: "value1" | "value2" | ... (and possibly | null)
        const stringLiteralPattern = /^(\()?("[\w-]+"(\s*\|\s*"[\w-]+")+)(\))?(\s*\|\s*null)?$/;
        const unionMatch = typeDefinition.match(stringLiteralPattern);
        if (!unionMatch)
            continue;
        // Extract string literal values
        const unionPart = unionMatch[2]; // The part with "value1" | "value2"
        const values = unionPart
            .split('|')
            .map((v) => v.trim())
            .filter((v) => v.startsWith('"'))
            .map((v) => v.slice(1, -1)); // Remove quotes
        if (values.length > 0) {
            enums.push({ name: typeName, values });
        }
    }
    return enums;
}
/**
 * Generate const arrays for enum types.
 *
 * Input: export type Status = "draft" | "in_progress" | "approved";
 * Output: export const STATUS_VALUES = ["draft", "in_progress", "approved"] as const;
 */
export function generateEnumValues(generatedTypes) {
    const results = new Map();
    for (const [filename, typescript] of generatedTypes) {
        const enums = parseEnumTypes(typescript);
        if (enums.length === 0)
            continue;
        // Generate const arrays
        const enumDeclarations = enums.map(({ name, values }) => {
            const constantName = `${name.replace(/([a-z])([A-Z])/g, '$1_$2').toUpperCase()}_VALUES`;
            const valuesString = values.map((v) => `"${v}"`).join(', ');
            return `export const ${constantName} = [${valuesString}] as const;`;
        });
        // Create a separate file: <basename>.enum-values.ts
        const enumFilename = filename.replace(/\.ts$/, '.enum-values.ts');
        const content = `${BANNER}\n\n${enumDeclarations.join('\n')}\n`;
        results.set(enumFilename, content);
    }
    return results;
}
//# sourceMappingURL=enum-values.js.map