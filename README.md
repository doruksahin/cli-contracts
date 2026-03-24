# @dispatch/cli-contracts

> CLI contract codegen — JSON Schema to TypeScript types, Zod schemas, and metadata

Converts CLI tool JSON schemas into TypeScript types, Zod schemas, field metadata, and enum value arrays. Designed for projects that surface CLI data via structured contracts.

## Features

- ✅ **TypeScript types** from JSON Schema (via json-schema-to-typescript)
- ✅ **Zod schemas** for runtime validation (via json-schema-to-zod)
- ✅ **Field metadata** for UI labels (extracted from schema `title` properties)
- ✅ **Enum value arrays** for dropdowns/selects
- ✅ **Type prefixing** to avoid cross-API collisions
- ✅ **Python null handling** (makes non-required fields nullable)

## Installation

```bash
pnpm add @dispatch/cli-contracts
```

## Usage

### Basic Example

```typescript
import { generateTypes, generateZodSchemas, generateFieldMetadata, generateEnumValues } from '@dispatch/cli-contracts'
import { writeFileSync } from 'fs'
import { resolve } from 'path'

// Define your sources (typically loaded from external-sources.json)
const sources = [
  {
    name: 'claude-plans',
    api: 'plans',
    domain: 'list',
    type: 'query',
    schema_file: 'claude-plans.schema.json',
    output_file: 'plans.ts',
    type_prefix: 'Plan'
  }
]

const schemasDir = './cli_contracts/schemas'
const outputDir = './src/shared/types/generated'

// Generate types
const types = await generateTypes(sources, schemasDir)
const zod = await generateZodSchemas(sources, schemasDir)
const fieldMeta = generateFieldMetadata(sources, schemasDir)
const enums = generateEnumValues(types)

// Write outputs
for (const [filename, content] of types) {
  writeFileSync(resolve(outputDir, filename), content)
}
for (const [filename, content] of zod) {
  writeFileSync(resolve(outputDir, filename), content)
}
for (const [filename, content] of fieldMeta) {
  writeFileSync(resolve(outputDir, filename), content)
}
for (const [filename, content] of enums) {
  writeFileSync(resolve(outputDir, filename), content)
}
```

### Contract Format

Sources are defined in an `external-sources.json` file:

```json
[
  {
    "name": "claude-plans",
    "api": "plans",
    "domain": "list",
    "type": "query",
    "command": "claude-plans schema",
    "schema_file": "claude-plans.schema.json",
    "output_file": "plans.ts",
    "description": "Plans CLI output schema",
    "type_prefix": "Plan"
  }
]
```

**Fields:**

- `name` — Unique identifier
- `api` — API grouping (e.g., `plans`, `sessions`)
- `domain` — Domain/operation (e.g., `list`, `watch`, `analyze`)
- `type` — `query` (one-shot), `stream` (NDJSON), or `input` (user-provided)
- `command` — Optional CLI command to fetch schema
- `schema_file` — JSON schema filename (in `schemasDir`)
- `output_file` — TypeScript output filename
- `type_prefix` — Prefix for generated types (avoids collisions)
- `description` — Optional description

### Type System

Generated files:

- `plans.ts` — TypeScript interfaces
- `plans.zod.ts` — Zod schemas
- `plans.field-meta.ts` — Field metadata (UI labels)
- `plans.enum-values.ts` — Enum value arrays

## API

### Generators

#### `generateTypes(sources, schemasDir)`

Generates TypeScript interfaces from JSON schemas.

**Returns:** `Map<string, string>` (filename → content)

#### `generateZodSchemas(sources, schemasDir)`

Generates Zod schemas from JSON schemas.

**Returns:** `Map<string, string>` (filename → content)

#### `generateFieldMetadata(sources, schemasDir)`

Generates field metadata objects for UI labels.

**Returns:** `Map<string, string>` (filename → content)

#### `generateEnumValues(generatedTypes)`

Generates enum value arrays from generated TypeScript types.

**Parameters:**
- `generatedTypes` — Output from `generateTypes()`

**Returns:** `Map<string, string>` (filename → content)

### Utilities

#### `prefixSchemaTypes(schema, prefix)`

Prefixes type names in a JSON schema to avoid collisions.

#### `makeNonRequiredNullable(schema)`

Makes non-required properties nullable (Python null handling).

#### `derefSchema(node, defs)`

Recursively resolves $ref pointers in a JSON schema.

## Design Philosophy

**Package handles generation. Projects handle orchestration.**

This package provides:
- ✅ Generators (pure functions that return `Map<string, string>`)
- ✅ Utilities (schema transformations)
- ✅ Type definitions (Zod schemas for contract format)

Projects provide:
- File I/O (read schemas, write outputs)
- Pipeline orchestration (what to generate, in what order)
- Barrel exports (how to group and re-export types)
- CLI integration (arg parsing, mode switching)

This separation maximizes flexibility across different project structures.

## Related Projects

- **dispatcch-electron** — Electron app using this package
- **skills-tui-rs** — Rust TUI using same contract pattern
- **claude-plans** — Python CLI that generates schemas

## License

MIT
