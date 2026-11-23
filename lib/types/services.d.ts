/** Services offered by the SoMark setup screen and profile configuration. */
export declare const SERVICE_PRESETS: {
    readonly 'somark-cn': "https://somark.cn/api/v1";
    readonly 'somark-global': "https://somark.ai/api/v1";
    readonly 'oxr-free': "https://free-oxr.somark.cn/api/v1";
};
export declare const SERVICES: readonly ["somark-cn", "somark-global", "oxr-free", "private"];
export type SomarkService = typeof SERVICES[number];
/** Resolve a service selection or an existing profile's explicit baseURL. */
export declare function serviceBaseURL(service?: SomarkService, baseURL?: string): string;
