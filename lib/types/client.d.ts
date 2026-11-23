/**
 * SoMark document-parsing API client: multipart task submission, status
 * polling, option normalization, metadata extraction, and output capping.
 * Pure against the network — every HTTP call goes through the global `fetch`,
 * which tests stub; nothing here touches `ctx` or the filesystem.
 * @module @deepseek-ai/dsh-tool-somark/client
 */
import { HarnessError } from '@deepseek-ai/dsh-llm';
import type { SomarkElementFormatKey, SomarkElementFormatOverrides, SomarkElementFormats, SomarkErrorCode, SomarkFeatureConfig, SomarkFeatureConfigOverrides, SomarkOutputCaps, SomarkOutputFormat, SomarkParseOutput, SomarkTaskOutputs, SomarkToolResult } from './types.ts';
/** Public SoMark API base; the parse endpoints append their paths. */
export declare const SOMARK_DEFAULT_BASE_URL: "https://somark.cn/api/v1";
/** Multipart task-submission endpoint. */
export declare const SOMARK_PARSE_PATH = "/parse/async";
/** Task-status polling endpoint. */
export declare const SOMARK_CHECK_PATH = "/parse/async_check";
/** Formats requested per parse when config omits them. */
export declare const DEFAULT_OUTPUT_FORMATS: readonly SomarkOutputFormat[];
/** Default per-element rendering formats (the SoMark workbench defaults). */
export declare const DEFAULT_ELEMENT_FORMATS: SomarkElementFormats;
/** Default feature switches (the SoMark workbench defaults). */
export declare const DEFAULT_FEATURE_CONFIG: SomarkFeatureConfig;
/** Allowed rendering values per element-format key. */
export declare const SUPPORTED_ELEMENT_FORMAT_VALUES: Record<SomarkElementFormatKey, readonly string[]>;
/** Default delay between status polls (2 seconds). */
export declare const DEFAULT_POLL_INTERVAL_MS = 2000;
/** Default poll attempts at the default interval (≈ 33 minutes). */
export declare const DEFAULT_MAX_POLL_ATTEMPTS = 1000;
/** Default upload cap — SoMark's documented 200 MB file limit. */
export declare const DEFAULT_MAX_FILE_BYTES: number;
/** Default cap on the markdown returned in one tool result. */
export declare const DEFAULT_MARKDOWN_CAP_CHARS = 200000;
/** Default cap on the stringified JSON returned in one tool result. */
export declare const DEFAULT_JSON_CAP_CHARS = 200000;
/** File extensions the SoMark API accepts, lowercased. */
export declare const SUPPORTED_DOCUMENT_EXTENSIONS: ReadonlySet<string>;
/**
 * Typed SoMark failure extending {@link HarnessError}, so the tool registry
 * exposes the stable machine-routable code on `error.info.code`.
 */
export declare class SomarkError extends HarnessError {
    readonly code: SomarkErrorCode;
    constructor(code: SomarkErrorCode, message: string, options?: ErrorOptions);
}
/**
 * The lowercase extension of a path, or `undefined` when it has none.
 * @param path - the path to inspect.
 * @returns the extension without its dot, lowercased, or undefined.
 */
export declare function documentExtension(path: string): string | undefined;
/**
 * Whether an extension (lowercased, no dot) is accepted by the SoMark API.
 * @param extension - the extension to test, as returned by {@link documentExtension}.
 * @returns true when the API accepts the extension.
 */
export declare function isSupportedDocumentExtension(extension: string | undefined): boolean;
/**
 * Merge partial element-format overrides onto the defaults and reject unknown
 * keys or values. Deployment config passes through here at plugin load so a
 * typo fails the load instead of a later parse. A `null` value unsets a key
 * and keeps its default.
 * @param partial - the configured overrides, if any.
 * @returns the complete element formats sent with every request.
 */
export declare function normalizeElementFormats(partial?: SomarkElementFormatOverrides): SomarkElementFormats;
/**
 * Merge partial feature-config overrides onto the defaults and reject unknown
 * keys or non-boolean values. Deployment config passes through here at plugin
 * load so a typo fails the load instead of a later parse. A `null` value
 * unsets a key and keeps its default.
 * @param partial - the configured overrides, if any.
 * @returns the complete feature config sent with every request.
 */
export declare function normalizeFeatureConfig(partial?: SomarkFeatureConfigOverrides): SomarkFeatureConfig;
/**
 * Validate a requested output-format list (at least one, all supported).
 * @param values - the formats to request.
 * @returns the same formats in order.
 */
export declare function normalizeOutputFormats(values: readonly string[]): SomarkOutputFormat[];
/** Options for {@link submitParseTask}. */
export interface SubmitParseTaskOptions {
    /** Endpoint base; the parse path appends. */
    baseURL: string;
    /** API key, sent as the multipart `api_key` field when the service uses one. */
    apiKey?: string;
    /** The document bytes to upload. */
    file: Uint8Array;
    /** The document file name, sent as the multipart `file` filename. */
    fileName: string;
    /** Formats to request. */
    outputFormats: readonly SomarkOutputFormat[];
    /** Complete per-element rendering formats. */
    elementFormats: SomarkElementFormats;
    /** Complete feature switches. */
    featureConfig: SomarkFeatureConfig;
    /** Cancels the submission request. */
    signal?: AbortSignal;
}
/**
 * Submit one document to the SoMark async parse API and return the task id.
 * @param options - submission parameters.
 * @returns the `task_id` SoMark assigned.
 */
export declare function submitParseTask(options: SubmitParseTaskOptions): Promise<string>;
/** Options for {@link pollParseTask}. */
export interface PollParseTaskOptions {
    /** Endpoint base; the check path appends. */
    baseURL: string;
    /** API key, if the service uses one. */
    apiKey?: string;
    /** The task id returned by {@link submitParseTask}. */
    taskId: string;
    /** Maximum number of polls before giving up. */
    maxAttempts: number;
    /** Delay between polls, in milliseconds. */
    intervalMs: number;
    /** Cancels the wait between polls and the in-flight check. */
    signal?: AbortSignal;
}
/**
 * Poll a SoMark parse task until it succeeds or fails. A failed check HTTP
 * status or an unparseable body counts as one attempt and is retried; only an
 * explicit `FAILED` status, an abort, or the attempt cap stops the loop.
 * @param options - polling parameters.
 * @returns the task `outputs` on success.
 */
export declare function pollParseTask(options: PollParseTaskOptions): Promise<SomarkParseOutput>;
/**
 * Extract the markdown, JSON payload, and metadata page/token counts from a
 * successful task's outputs. Counts default to 0 when the JSON metadata is
 * missing or malformed, so the result stays a typed value.
 * @param outputs - the outputs returned by the API.
 * @returns normalized task outputs.
 */
export declare function extractParseOutputs(outputs: SomarkParseOutput): SomarkTaskOutputs;
/**
 * Apply the configured output caps to a parsed task's outputs. Markdown is
 * sliced with a `truncated` flag; JSON is dropped with a `jsonOmitted` flag
 * when its stringified form exceeds the JSON cap.
 * @param outputs - the parsed task outputs.
 * @param caps - the configured caps.
 * @returns the canonical tool result.
 */
export declare function capParseOutputs(outputs: SomarkTaskOutputs, caps: SomarkOutputCaps): SomarkToolResult;
/**
 * Render the model-facing text for a completed parse result.
 * @param value - the canonical tool result.
 * @returns the text the model sees.
 */
export declare function formatParseResult(value: SomarkToolResult): string;
