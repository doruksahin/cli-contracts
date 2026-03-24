/**
 * Recursively resolve $ref pointers within a JSON schema, inlining $defs.
 * Only handles local refs (#/$defs/...) which is all our schemas use.
 */
export function derefSchema(node, defs) {
    if (node === null || typeof node !== 'object')
        return node;
    if (Array.isArray(node))
        return node.map((item) => derefSchema(item, defs));
    const obj = node;
    if ('$ref' in obj && typeof obj['$ref'] === 'string') {
        const ref = obj['$ref'];
        const match = ref.match(/^#\/\$defs\/(.+)$/);
        if (match && defs[match[1]]) {
            return derefSchema(defs[match[1]], defs);
        }
    }
    const result = {};
    for (const [key, value] of Object.entries(obj)) {
        if (key === '$defs')
            continue;
        result[key] = derefSchema(value, defs);
    }
    return result;
}
/**
 * Detect the discriminant property for a `oneOf` schema.
 * Checks explicit `discriminator.propertyName` first, then auto-detects
 * by looking for a shared property with `const` values across all variants.
 */
export function findDiscriminant(schema) {
    const disc = schema.discriminator;
    if (disc?.propertyName && typeof disc.propertyName === 'string') {
        return disc.propertyName;
    }
    const oneOf = schema.oneOf;
    if (!Array.isArray(oneOf) || oneOf.length < 2)
        return null;
    const allObjects = oneOf.every((v) => typeof v === 'object' && v !== null && v.properties);
    if (!allObjects)
        return null;
    const firstProps = oneOf[0].properties;
    for (const propName of Object.keys(firstProps)) {
        const prop = firstProps[propName];
        if (!prop || !('const' in prop))
            continue;
        const allHaveConst = oneOf.every((v) => {
            const props = v.properties;
            const p = props?.[propName];
            return p && 'const' in p;
        });
        if (allHaveConst)
            return propName;
    }
    return null;
}
/**
 * Normalize a schema so the library's `parseSimpleDiscriminatedOneOf` accepts it:
 * - Adds `discriminator: { propertyName }` if auto-detected
 * - Ensures each variant's discriminant property has `type: "string"` (required by the library)
 * - Removes root-level `type: "object"` so `selectParser` reaches the discriminated branch
 *   (otherwise `its.an.object` matches first and routes to `parseObject`)
 * - Recurses into nested schemas
 */
export function normalizeDiscriminatedUnions(schema) {
    if (schema === null || typeof schema !== 'object' || Array.isArray(schema))
        return schema;
    const obj = { ...schema };
    // Recurse into sub-schemas
    for (const key of ['properties', '$defs', 'definitions']) {
        const sub = obj[key];
        if (sub && typeof sub === 'object' && !Array.isArray(sub)) {
            const result = {};
            for (const [k, v] of Object.entries(sub)) {
                result[k] = normalizeDiscriminatedUnions(v);
            }
            obj[key] = result;
        }
    }
    for (const key of ['items', 'additionalProperties']) {
        if (obj[key] && typeof obj[key] === 'object') {
            obj[key] = normalizeDiscriminatedUnions(obj[key]);
        }
    }
    for (const key of ['oneOf', 'anyOf', 'allOf']) {
        if (Array.isArray(obj[key])) {
            obj[key] = obj[key].map((v) => normalizeDiscriminatedUnions(v));
        }
    }
    // Detect and normalize discriminated oneOf
    const discriminant = findDiscriminant(obj);
    if (discriminant && Array.isArray(obj.oneOf)) {
        obj.discriminator = { propertyName: discriminant };
        // Remove root `type: "object"` — it causes selectParser to route to parseObject
        // before reaching the simpleDiscriminatedOneOf check
        delete obj.type;
        // The library requires discriminant properties to have `type: "string"`
        obj.oneOf = obj.oneOf.map((variant) => {
            const v = { ...variant };
            const props = { ...v.properties };
            const discProp = props[discriminant];
            if (discProp && !discProp.type) {
                props[discriminant] = { type: 'string', ...discProp };
            }
            v.properties = props;
            return v;
        });
    }
    return obj;
}
//# sourceMappingURL=zod-helpers.js.map