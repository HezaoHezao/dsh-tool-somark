/**
 * Model-facing `somark_parse` tool over the SoMark document-parsing API. The
 * tool reads the document through `ctx.fs` (so mounted filesystem policy
 * applies), uploads it to the configured SoMark endpoint, polls the async task
 * to completion, and returns the parsed Markdown plus page/token metadata.
 * This package owns schemas, config validation, limits, and presentation; the
 * API mechanics live in `./client.ts`.
 * @module @deepseek-ai/dsh-tool-somark
 */
import type { Context } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
import type { SomarkElementFormatOverrides, SomarkFeatureConfigOverrides, SomarkOutputFormat } from './types.ts';
export { DEFAULT_ELEMENT_FORMATS, DEFAULT_FEATURE_CONFIG, DEFAULT_JSON_CAP_CHARS, DEFAULT_MARKDOWN_CAP_CHARS, DEFAULT_MAX_FILE_BYTES, DEFAULT_MAX_POLL_ATTEMPTS, DEFAULT_OUTPUT_FORMATS, DEFAULT_POLL_INTERVAL_MS, SOMARK_CHECK_PATH, SOMARK_DEFAULT_BASE_URL, SOMARK_PARSE_PATH, SUPPORTED_DOCUMENT_EXTENSIONS, SUPPORTED_ELEMENT_FORMAT_VALUES, SomarkError, capParseOutputs, documentExtension, extractParseOutputs, formatParseResult, isSupportedDocumentExtension, normalizeElementFormats, normalizeFeatureConfig, normalizeOutputFormats, pollParseTask, submitParseTask, } from './client.ts';
export type { PollParseTaskOptions, SubmitParseTaskOptions, } from './client.ts';
export type { SomarkCsFormat, SomarkElementFormatKey, SomarkElementFormatOverrides, SomarkElementFormats, SomarkFeatureConfig, SomarkFeatureConfigOverrides, SomarkFormulaFormat, SomarkImageFormat, SomarkOutputCaps, SomarkOutputFormat, SomarkParseOutput, SomarkTableFormat, SomarkTaskOutputs, SomarkToolResult, } from './types.ts';
/** Cordis plugin name used by loader diagnostics. */
export declare const name = "tool-somark";
/** Services required by the SoMark tool. */
export declare const inject: string[];
/** Plugin config: credential, endpoint, polling, upload cap, and output caps. */
export interface Config {
    /** SoMark API key. Falls back to `$SOMARK_API_KEY`. Empty → the tool errors. */
    apiKey?: string;
    /** Endpoint base; `/parse/async` and `/parse/async_check` append. */
    baseURL?: string;
    /** Formats requested per parse when a call omits `outputFormats`. */
    outputFormats?: SomarkOutputFormat[];
    /** Partial per-element rendering-format overrides onto the defaults. */
    elementFormats?: SomarkElementFormatOverrides;
    /** Partial feature-switch overrides onto the defaults. */
    featureConfig?: SomarkFeatureConfigOverrides;
    /** Delay between status polls, in milliseconds. */
    pollIntervalMs?: number;
    /** Maximum status polls before the tool gives up. */
    maxPollAttempts?: number;
    /** Upload cap in bytes (SoMark documents a 200 MB limit). */
    maxFileBytes?: number;
    /** Inclusive cap on the markdown characters returned in one result. */
    markdownCapChars?: number;
    /** Inclusive cap on the stringified JSON characters returned in one result. */
    jsonCapChars?: number;
}
export declare const Config: z<Config>;
/**
 * Pure pending-state presenter: a read-kind card anchored at the document.
 * @param args - the validated tool arguments.
 * @returns the generic read-kind call view.
 */
export declare function presentSomarkCall(args: {
    path: string;
}): {
    card: 'generic';
    title: string;
    kind: 'read';
    rawInput: string;
    locations: {
        path: string;
    }[];
};
/**
 * Pure completed-state presenter: a generic card titled by the parsed file.
 * @param args - the validated tool arguments.
 * @returns the generic completed-card view.
 */
export declare function presentSomarkResult(args: {
    path: string;
}): {
    card: 'generic';
    title: string;
};
/**
 * Register the `somark_parse` tool. Load-time validation normalizes the
 * deployment element/feature overrides and output formats so a config typo
 * fails the plugin load, never a later parse.
 * @param ctx - the plugin context; registrations are effect-scoped.
 * @param config - the validated plugin configuration.
 */
export declare function apply(ctx: Context, config: Config): void;
