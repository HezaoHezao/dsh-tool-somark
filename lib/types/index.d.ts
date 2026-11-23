/**
 * Model-facing `somark_parse` tool over the SoMark document-parsing API. The
 * tool reads the document through `ctx.fs` (so mounted filesystem policy
 * applies), uploads it to the configured SoMark endpoint, polls the async task
 * to completion, and returns the parsed Markdown plus page/token metadata.
 * This package owns schemas, config validation, limits, and presentation; the
 * API mechanics live in `./client.ts`.
 * @module @deepseek-ai/dsh-tool-somark
 */
import type { Context, Volatile } from '@deepseek-ai/cordis';
import z from '@deepseek-ai/schemastery';
import { type SomarkService } from './services.ts';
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
    /** SoMark API key. Public SoMark endpoints fall back to `$SOMARK_API_KEY`. */
    apiKey?: string;
    /** API base URL this key belongs to, saved by the Desktop settings form. */
    apiKeyBaseURL?: string;
    /** Service selected in the Desktop setup. */
    service?: SomarkService;
    /** API base URL for private or existing URL-based configurations. */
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
export declare const Config: z<Schemastery.ObjectS<NoInfer<{
    apiKey: z<string, string, "volatile">;
    apiKeyBaseURL: z<string, string, "volatile">;
    service: z<"" | "somark-cn" | "somark-global" | "oxr-free" | "private", "" | "somark-cn" | "somark-global" | "oxr-free" | "private", "volatile-defined">;
    baseURL: z<string, string, "volatile">;
    outputFormats: z<("markdown" | "json")[], ("markdown" | "json")[], "defined">;
    elementFormats: z<Schemastery.ObjectS<NoInfer<{
        image: z<"url" | "base64" | "none", "url" | "base64" | "none", "plain">;
        formula: z<"latex" | "mathml" | "ascii", "latex" | "mathml" | "ascii", "plain">;
        table: z<"markdown" | "html" | "image", "markdown" | "html" | "image", "plain">;
        cs: z<"image", "image", "plain">;
    }>>, Schemastery.ObjectT<NoInfer<{
        image: z<"url" | "base64" | "none", "url" | "base64" | "none", "plain">;
        formula: z<"latex" | "mathml" | "ascii", "latex" | "mathml" | "ascii", "plain">;
        table: z<"markdown" | "html" | "image", "markdown" | "html" | "image", "plain">;
        cs: z<"image", "image", "plain">;
    }>>, "plain">;
    featureConfig: z<Schemastery.ObjectS<NoInfer<{
        enable_text_cross_page: z<boolean, boolean, "plain">;
        enable_table_cross_page: z<boolean, boolean, "plain">;
        enable_title_level_recognition: z<boolean, boolean, "plain">;
        enable_inline_image: z<boolean, boolean, "plain">;
        enable_table_image: z<boolean, boolean, "plain">;
        enable_image_understanding: z<boolean, boolean, "plain">;
        keep_header_footer: z<boolean, boolean, "plain">;
    }>>, Schemastery.ObjectT<NoInfer<{
        enable_text_cross_page: z<boolean, boolean, "plain">;
        enable_table_cross_page: z<boolean, boolean, "plain">;
        enable_title_level_recognition: z<boolean, boolean, "plain">;
        enable_inline_image: z<boolean, boolean, "plain">;
        enable_table_image: z<boolean, boolean, "plain">;
        enable_image_understanding: z<boolean, boolean, "plain">;
        keep_header_footer: z<boolean, boolean, "plain">;
    }>>, "plain">;
    pollIntervalMs: z<number, number, "defined">;
    maxPollAttempts: z<number, number, "defined">;
    maxFileBytes: z<number, number, "defined">;
    markdownCapChars: z<number, number, "defined">;
    jsonCapChars: z<number, number, "defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    apiKey: z<string, string, "volatile">;
    apiKeyBaseURL: z<string, string, "volatile">;
    service: z<"" | "somark-cn" | "somark-global" | "oxr-free" | "private", "" | "somark-cn" | "somark-global" | "oxr-free" | "private", "volatile-defined">;
    baseURL: z<string, string, "volatile">;
    outputFormats: z<("markdown" | "json")[], ("markdown" | "json")[], "defined">;
    elementFormats: z<Schemastery.ObjectS<NoInfer<{
        image: z<"url" | "base64" | "none", "url" | "base64" | "none", "plain">;
        formula: z<"latex" | "mathml" | "ascii", "latex" | "mathml" | "ascii", "plain">;
        table: z<"markdown" | "html" | "image", "markdown" | "html" | "image", "plain">;
        cs: z<"image", "image", "plain">;
    }>>, Schemastery.ObjectT<NoInfer<{
        image: z<"url" | "base64" | "none", "url" | "base64" | "none", "plain">;
        formula: z<"latex" | "mathml" | "ascii", "latex" | "mathml" | "ascii", "plain">;
        table: z<"markdown" | "html" | "image", "markdown" | "html" | "image", "plain">;
        cs: z<"image", "image", "plain">;
    }>>, "plain">;
    featureConfig: z<Schemastery.ObjectS<NoInfer<{
        enable_text_cross_page: z<boolean, boolean, "plain">;
        enable_table_cross_page: z<boolean, boolean, "plain">;
        enable_title_level_recognition: z<boolean, boolean, "plain">;
        enable_inline_image: z<boolean, boolean, "plain">;
        enable_table_image: z<boolean, boolean, "plain">;
        enable_image_understanding: z<boolean, boolean, "plain">;
        keep_header_footer: z<boolean, boolean, "plain">;
    }>>, Schemastery.ObjectT<NoInfer<{
        enable_text_cross_page: z<boolean, boolean, "plain">;
        enable_table_cross_page: z<boolean, boolean, "plain">;
        enable_title_level_recognition: z<boolean, boolean, "plain">;
        enable_inline_image: z<boolean, boolean, "plain">;
        enable_table_image: z<boolean, boolean, "plain">;
        enable_image_understanding: z<boolean, boolean, "plain">;
        keep_header_footer: z<boolean, boolean, "plain">;
    }>>, "plain">;
    pollIntervalMs: z<number, number, "defined">;
    maxPollAttempts: z<number, number, "defined">;
    maxFileBytes: z<number, number, "defined">;
    markdownCapChars: z<number, number, "defined">;
    jsonCapChars: z<number, number, "defined">;
}>>, "plain">;
/** Configuration received by Cordis after schema resolution. */
type RuntimeConfig = Omit<Config, 'service' | 'baseURL' | 'apiKey' | 'apiKeyBaseURL'> & {
    service: Volatile<SomarkService | ''>;
    baseURL: Volatile<string | undefined>;
    apiKey: Volatile<string | undefined>;
    apiKeyBaseURL: Volatile<string | undefined>;
};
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
export declare function apply(ctx: Context, config: RuntimeConfig): void;
