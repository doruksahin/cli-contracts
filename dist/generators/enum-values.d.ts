/**
 * Generate const arrays for enum types.
 *
 * Input: export type Status = "draft" | "in_progress" | "approved";
 * Output: export const STATUS_VALUES = ["draft", "in_progress", "approved"] as const;
 */
export declare function generateEnumValues(generatedTypes: Map<string, string>): Map<string, string>;
//# sourceMappingURL=enum-values.d.ts.map