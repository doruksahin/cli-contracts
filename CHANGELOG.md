# Changelog

All notable changes to `@dispatch/cli-contracts` will be documented in this file.

## [0.1.0] - 2026-03-24

### Added

- Initial release of `@dispatch/cli-contracts` package
- Core generators:
  - `generateTypes` - JSON Schema → TypeScript interfaces
  - `generateZodSchemas` - JSON Schema → Zod schemas
  - `generateFieldMetadata` - Schema titles → UI metadata
  - `generateEnumValues` - Enum types → value arrays
- Utilities:
  - `prefixSchemaTypes` - Type name prefixing for cross-API collision avoidance
  - `makeNonRequiredNullable` - Python null handling
  - `derefSchema` - JSON Schema $ref resolution
  - `normalizeDiscriminatedUnions` - Discriminated union normalization for Zod
- Type definitions:
  - `ExternalSource` - Contract format schema
  - `ExternalSourceSchema` - Zod schema for validation
- Complete TypeScript definitions (.d.ts)
- ESM-only output (no CJS)
- Smoke tests for package exports

### Design Decisions

- **Package handles generation, projects handle orchestration** - Generators are pure functions that return `Map<string, string>`, caller controls file I/O and output structure
- **schemasDir parameterization** - Generators accept schema directory as parameter for flexibility across projects
- **No config files** - Projects pass `ExternalSource[]` directly
- **No barrel generation** - Projects decide their own barrel export strategy
- **Direct dependencies** - All codegen dependencies (json-schema-to-typescript, json-schema-to-zod, zod) are direct deps, not peer

### Extracted From

- `dispatcch-electron/scripts/codegen/` - Original implementation
- Design recommendations from LLM discussion via `llm-discuss` skill

### Integration

- Used by `dispatcch-electron` (via file path dependency)
- Compatible with `skills-tui-rs` contract pattern
- Reusable across any project following the external-sources.json contract format
