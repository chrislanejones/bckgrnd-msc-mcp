/**
 * The JSON Schema subset validator for contracts/performance.json: type, const, enum,
 * required, properties, additionalProperties, minimum, maximum, maxItems, items, oneOf,
 * $ref. Pure, and the one copy: the app's `openTake` uses it, and the tools load it
 * through tools/performance-schema.mjs, so a take file is held to the same contract in
 * the browser and in the checks.
 */
/** A function from a document to its list of errors (empty: it validates). */
export declare function schemaValidator(schema: object): (doc: unknown) => string[];
/** contracts/performance.json, as bundled. */
export declare const PERFORMANCE_SCHEMA: object;
/** Validate a take against contracts/performance.json: the list of errors, empty when it validates. */
export declare const validateTake: (doc: unknown) => string[];
