window.__ModuleLoader__.load({ id: "dsh-tool-somark", factory(require) {
const module = { exports: {} };
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// client/setup.jsx
var setup_exports = {};
__export(setup_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(setup_exports);
var import_react = __toESM(require("react"), 1);
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");

// src/services.ts
var SERVICE_PRESETS = {
  "somark-cn": "https://somark.cn/api/v1",
  "somark-global": "https://somark.ai/api/v1",
  "oxr-free": "https://free-oxr.somark.cn/api/v1"
};
var SERVICES = ["somark-cn", "somark-global", "oxr-free", "private"];
var OXR_BASE_URL = SERVICE_PRESETS["oxr-free"];
function serviceBaseURL(service, baseURL) {
  if (service !== void 0 && service !== "private") return SERVICE_PRESETS[service];
  if (service === void 0 && !baseURL?.trim()) return SERVICE_PRESETS["somark-cn"];
  const url = URL.parse(baseURL?.trim() ?? "");
  if (!url || !["http:", "https:"].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
    throw new Error("Enter an absolute HTTP or HTTPS API base URL without credentials, a query, or a fragment.");
  }
  return url.href.replace(/\/+$/, "");
}

// client/setup.jsx
var packageName = "dsh-tool-somark";
var entryId = "tool-somark";
var ANSWER_TIMEOUT_MS = 2e4;
var fieldSurface = {
  border: "0.5px solid var(--dsw-alias-border-l4)",
  borderRadius: "var(--dsw-radius-md)",
  background: "var(--dsw-alias-bg-layer-1)"
};
var panelSurface = { ...fieldSurface, display: "grid", gap: 10, padding: 12 };
var fieldLabel = { fontSize: 13, fontWeight: 500, lineHeight: 1.5, color: "var(--dsw-alias-label-primary)" };
var bodyText = { fontSize: 13, lineHeight: 1.5, color: "var(--dsw-alias-label-secondary)" };
var hintText = { fontSize: 12, lineHeight: 1.5, color: "var(--dsw-alias-label-tertiary)" };
var errorText = { fontSize: 12, lineHeight: 1.5, color: "var(--dsw-alias-label-error)" };
var stateRow = { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 14, lineHeight: 1.5, color: "var(--dsw-alias-label-primary)" };
var actionRow = { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" };
var labels = {
  zh: {
    title: "\u9009\u62E9\u6587\u6863\u89E3\u6790\u670D\u52A1",
    field: "\u89E3\u6790\u670D\u52A1",
    placeholder: "\u8BF7\u9009\u62E9",
    close: "\u5173\u95ED",
    later: "\u7A0D\u540E\u8BBE\u7F6E",
    cancel: "\u53D6\u6D88",
    save: "\u4FDD\u5B58",
    saving: "\u4FDD\u5B58\u4E2D",
    saved: "\u5DF2\u4FDD\u5B58",
    address: (url) => `\u63A5\u53E3\u5730\u5740\uFF1A${url}`,
    privateAddress: "\u63A5\u53E3\u5730\u5740\uFF08baseURL\uFF09",
    free: "\u65E0\u9700\u767B\u5F55\u6216 API Key\u3002\u5355\u4E2A\u6587\u4EF6\u4E0D\u8D85\u8FC7 10 MB\u300120 \u9875\uFF0C\u652F\u6301 PDF \u548C\u56FE\u7247\u3002",
    connection: "\u8FDE\u63A5\u65B9\u5F0F",
    connectionLabel: "\u9009\u62E9\u8FDE\u63A5 SoMark \u7684\u65B9\u5F0F",
    viaLogin: "\u8D26\u53F7\u767B\u5F55",
    viaKey: "API Key",
    inUse: "\u4F7F\u7528\u4E2D",
    loginIntro: "\u5728\u6D4F\u89C8\u5668\u4E2D\u767B\u5F55 SoMark \u5E76\u9009\u62E9\u9879\u76EE\uFF0C\u89E3\u6790\u7528\u91CF\u8BA1\u5165\u8BE5\u9879\u76EE\uFF0C\u65E0\u9700\u590D\u5236 API Key\u3002",
    signIn: "\u767B\u5F55\u5E76\u9009\u62E9\u9879\u76EE",
    starting: "\u6B63\u5728\u6253\u5F00\u767B\u5F55\u9875\u2026",
    waiting: "\u8BF7\u5728\u6D4F\u89C8\u5668\u4E2D\u767B\u5F55\u5E76\u9009\u62E9\u9879\u76EE\u3002",
    code: "\u8BF7\u6838\u5BF9\u9875\u9762\u4E0A\u7684\u8BF7\u6C42\u7801\uFF1A",
    openPage: "\u82E5\u6D4F\u89C8\u5668\u672A\u81EA\u52A8\u6253\u5F00\uFF0C\u8BF7\u70B9\u51FB\u6B64\u5904\u6253\u5F00\u767B\u5F55\u9875",
    cancelSignIn: "\u53D6\u6D88\u767B\u5F55",
    signedIn: "\u5DF2\u767B\u5F55",
    project: (name) => `\u9879\u76EE\u300C${name}\u300D`,
    switchProject: "\u5207\u6362\u9879\u76EE",
    signOut: "\u9000\u51FA\u767B\u5F55",
    keyNewer: "API Key \u7684\u914D\u7F6E\u65F6\u95F4\u8F83\u665A\uFF0C\u5F53\u524D\u4F7F\u7528 API Key\u3002\u91CD\u65B0\u767B\u5F55\u540E\u5C06\u4F7F\u7528\u8D26\u53F7\u767B\u5F55\u3002",
    loginNewer: "\u8D26\u53F7\u767B\u5F55\u7684\u914D\u7F6E\u65F6\u95F4\u8F83\u665A\uFF0C\u5F53\u524D\u4F7F\u7528\u8D26\u53F7\u767B\u5F55\u3002\u4FDD\u5B58\u65B0\u7684 API Key \u540E\u5C06\u4F7F\u7528 API Key\u3002",
    keyConfigured: "\u5DF2\u914D\u7F6E",
    replaceKey: "\u66F4\u6362",
    keyPlaceholder: "\u8F93\u5165\u6240\u9009\u7AD9\u70B9\u7684 API Key",
    newKey: "\u8F93\u5165\u65B0\u7684 API Key",
    keyEnvironment: "\u4E5F\u53EF\u901A\u8FC7\u73AF\u5883\u53D8\u91CF SOMARK_API_KEY \u914D\u7F6E\u3002",
    optionalKey: "API Key\uFF08\u9009\u586B\uFF09",
    switchTitle: (name) => `\u5207\u6362\u5230 ${name}\uFF1F`,
    switchIntro: (name) => `\u5F53\u524D\u670D\u52A1\u4E3A ${name}\u3002\u5207\u6362\u524D\u5C06\u6267\u884C\u4EE5\u4E0B\u64CD\u4F5C\uFF1A`,
    switchSignOut: "\u9000\u51FA\u5F53\u524D\u8D26\u53F7\u767B\u5F55\uFF0C\u5E76\u64A4\u9500\u670D\u52A1\u7AEF\u6388\u6743",
    switchKey: "\u5220\u9664\u672C\u673A\u4FDD\u5B58\u7684 API Key\uFF08SoMark \u5E73\u53F0\u4E0A\u7684 API Key \u4E0D\u53D7\u5F71\u54CD\uFF09",
    switchThenLogin: "\u7136\u540E\u6253\u5F00\u6D4F\u89C8\u5668\uFF0C\u767B\u5F55\u65B0\u7684\u670D\u52A1\u3002",
    switchEnv: "\u73AF\u5883\u53D8\u91CF SOMARK_API_KEY \u4E0D\u53D7\u5F71\u54CD\u3002",
    switchConfirm: "\u9000\u51FA\u5E76\u5207\u6362",
    switchConfirmLogin: "\u9000\u51FA\u5E76\u767B\u5F55",
    invalidURL: "\u8BF7\u8F93\u5165\u6709\u6548\u7684 HTTP \u6216 HTTPS \u63A5\u53E3\u670D\u52A1\u5730\u5740\u3002",
    failed: "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002",
    unavailable: "\u5F53\u524D\u914D\u7F6E\u4E0D\u53EF\u7F16\u8F91\u3002",
    requestFailed: "\u64CD\u4F5C\u672A\u5B8C\u6210\uFF0C\u8BF7\u91CD\u8BD5\u3002",
    noAnswer: "\u672A\u6536\u5230\u767B\u5F55\u7ED3\u679C\uFF0C\u8BF7\u91CD\u8BD5\u3002",
    why: {
      refused: "SoMark \u672A\u63A5\u53D7\u672C\u6B21\u767B\u5F55\u8BF7\u6C42\uFF0C\u8BE5\u7AD9\u70B9\u53EF\u80FD\u5C1A\u672A\u5F00\u901A DSH \u8D26\u53F7\u767B\u5F55\u3002\u8BF7\u6539\u7528 API Key\u3002",
      unreachable: "\u65E0\u6CD5\u8FDE\u63A5 SoMark \u767B\u5F55\u670D\u52A1\uFF0C\u8BF7\u68C0\u67E5\u7F51\u7EDC\u540E\u91CD\u8BD5\u3002",
      denied: "\u6388\u6743\u8BF7\u6C42\u5DF2\u5728\u6D4F\u89C8\u5668\u4E2D\u88AB\u62D2\u7EDD\u3002",
      expired: "\u767B\u5F55\u9875\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u3002",
      unsupported: "\u8BE5\u7AD9\u70B9\u6682\u4E0D\u652F\u6301\u8D26\u53F7\u767B\u5F55\uFF0C\u8BF7\u6539\u7528 API Key\u3002",
      config: "\u767B\u5F55\u5730\u5740\u914D\u7F6E\u65E0\u6548\uFF0C\u8BF7\u68C0\u67E5 SOMARK_AUTH_ORIGIN\u3002",
      busy: "\u5DF2\u6709\u767B\u5F55\u6B63\u5728\u8FDB\u884C\uFF0C\u8BF7\u5148\u5B8C\u6210\u6216\u53D6\u6D88\u3002",
      ended: "\u767B\u5F55\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u767B\u5F55\u3002",
      other: "\u767B\u5F55\u672A\u5B8C\u6210\uFF0C\u8BF7\u91CD\u8BD5\u3002"
    },
    "somark-cn": "SoMark API \u56FD\u5185\u7AD9",
    "somark-global": "SoMark API \u6D77\u5916\u7AD9",
    "oxr-free": "OXR Free API",
    private: "\u79C1\u6709\u5316\u90E8\u7F72"
  },
  en: {
    title: "Choose a document parsing service",
    field: "Parsing service",
    placeholder: "Select a service",
    close: "Close",
    later: "Set up later",
    cancel: "Cancel",
    save: "Save",
    saving: "Saving",
    saved: "Saved",
    address: (url) => `API address: ${url}`,
    privateAddress: "API address (baseURL)",
    free: "No sign-in or API key needed. Up to 10 MB and 20 pages per file; PDF and images only.",
    connection: "Connection",
    connectionLabel: "How to connect to SoMark",
    viaLogin: "Account sign-in",
    viaKey: "API key",
    inUse: "In use",
    loginIntro: "Sign in to SoMark in the browser and choose a project. Parsing counts against that project; no key to copy.",
    signIn: "Sign in and choose a project",
    starting: "Opening the sign-in page\u2026",
    waiting: "Sign in in the browser and choose a project.",
    code: "Check that the page shows the code",
    openPage: "If the browser did not open, open the sign-in page here",
    cancelSignIn: "Cancel sign-in",
    signedIn: "Signed in",
    project: (name) => `Project \u201C${name}\u201D`,
    switchProject: "Switch project",
    signOut: "Sign out",
    keyNewer: "The API key was saved later, so it is in use. Sign in again to use the account instead.",
    loginNewer: "The account was signed in later, so it is in use. Save a new API key to use the key instead.",
    keyConfigured: "Configured",
    replaceKey: "Replace",
    keyPlaceholder: "Enter the API key for this site",
    newKey: "Enter a new API key",
    keyEnvironment: "You can also set SOMARK_API_KEY.",
    optionalKey: "API key (optional)",
    switchTitle: (name) => `Switch to ${name}?`,
    switchIntro: (name) => `You are using ${name}. Before switching:`,
    switchSignOut: "You are signed out (the authorization is revoked on the server too)",
    switchKey: "The API key saved on this machine is removed (it is not revoked on SoMark)",
    switchThenLogin: "Then the browser opens to sign in to the new service.",
    switchEnv: "The SOMARK_API_KEY environment variable is not affected.",
    switchConfirm: "Sign out and switch",
    switchConfirmLogin: "Sign out and sign in",
    invalidURL: "Enter a valid HTTP or HTTPS API address.",
    failed: "Could not save. Please try again.",
    unavailable: "This configuration is read-only.",
    requestFailed: "The operation did not complete. Please try again.",
    noAnswer: "No sign-in result arrived. Please try again.",
    why: {
      refused: "SoMark did not accept this sign-in request; account sign-in for DSH may not be open on this site yet. Use an API key for now.",
      unreachable: "Could not reach the SoMark sign-in service. Check the network and try again.",
      denied: "You declined the authorization in the browser.",
      expired: "The sign-in page expired. Please sign in again.",
      unsupported: "This site does not support account sign-in yet. Use an API key.",
      config: "The sign-in address is not valid. Check SOMARK_AUTH_ORIGIN.",
      busy: "Another sign-in is in progress. Finish or cancel it first.",
      ended: "The sign-in has ended. Please sign in again.",
      other: "The sign-in did not complete. Please try again."
    },
    "somark-cn": "SoMark API (China)",
    "somark-global": "SoMark API (Global)",
    "oxr-free": "OXR Free API",
    private: "Private deployment"
  }
};
function validAddress(service, baseURL) {
  try {
    return serviceBaseURL(service || void 0, baseURL);
  } catch {
    return void 0;
  }
}
function signInOf(config, site) {
  const status = config.signInStatus?.[site];
  return status?.state ? status : void 0;
}
var REQUEST_FIELDS = { signIn: "loginAttempt", cancel: "cancelAttempt", signOut: "logoutAttempt" };
function ServiceSettings({ form, settings, onDismiss, onSaved }) {
  const copy = document.documentElement.lang.toLowerCase().startsWith("zh") ? labels.zh : labels.en;
  const subscribe = (0, import_react.useCallback)((listener) => form.subscribe(listener), [form]);
  const read = (0, import_react.useCallback)(() => form.getSnapshot(), [form]);
  const snapshot = (0, import_react.useSyncExternalStore)(subscribe, read);
  const subscribeSettings = (0, import_react.useCallback)((listener) => settings.subscribe(listener), [settings]);
  const readSettings = (0, import_react.useCallback)(() => settings.getSnapshot(), [settings]);
  const view = (0, import_react.useSyncExternalStore)(subscribeSettings, readSettings).view;
  const [draft, setDraft] = (0, import_react.useState)();
  const [status, setStatus] = (0, import_react.useState)("");
  const [keyDraft, setKeyDraft] = (0, import_react.useState)("");
  const [replacingKey, setReplacingKey] = (0, import_react.useState)(false);
  const [method, setMethod] = (0, import_react.useState)();
  const [request, setRequest] = (0, import_react.useState)();
  const [engaged, setEngaged] = (0, import_react.useState)(false);
  const [switching, setSwitching] = (0, import_react.useState)();
  const serviceId = (0, import_react.useId)();
  const urlId = (0, import_react.useId)();
  const keyId = (0, import_react.useId)();
  const methodId = (0, import_react.useId)();
  const current = snapshot.value ?? {};
  const activation = onDismiss !== void 0;
  const currentService = current.service || (current.baseURL ? Object.keys(SERVICE_PRESETS).find((service2) => SERVICE_PRESETS[service2] === current.baseURL) ?? "private" : "");
  const currentAddress = validAddress(currentService, current.baseURL);
  const service = draft?.service ?? currentService;
  const privateURL = draft?.privateURL ?? (currentService === "private" ? current.baseURL : "") ?? "";
  const baseURL = service === "private" ? privateURL : SERVICE_PRESETS[service] ?? "";
  const address = validAddress(service, baseURL);
  const free = address === SERVICE_PRESETS["oxr-free"];
  const official = service === "somark-cn" || service === "somark-global";
  const site = service === "somark-global" ? "global" : "cn";
  const storedKey = view?.namespaces.find((row) => row.ns === entryId)?.secrets?.some((secret) => secret.path.length === 1 && secret.path[0] === "apiKey" && secret.set);
  const keyAddress = storedKey ? current.apiKeyBaseURL || currentAddress : void 0;
  const keyConfigured = keyAddress !== void 0 && keyAddress === address;
  const saving = status === "saving";
  const canEdit = snapshot.status === "ready" && snapshot.writable && !saving;
  const nextKey = free ? "" : keyDraft.trim();
  const hasChanges = nextKey !== "" || draft !== void 0 && (service !== currentService || service === "private" && (address ?? privateURL.trim()) !== (currentAddress ?? current.baseURL?.trim() ?? ""));
  const canSave = canEdit && Boolean(service) && hasChanges;
  const signIn = official ? signInOf(current, site) : void 0;
  const signedIn = signIn?.state === "signed-in" || signIn?.state === "failed" && signIn.signedInAt > 0;
  const loginInUse = signedIn && (!keyConfigured || (signIn.signedInAt ?? 0) >= (current.apiKeySavedAt ?? 0));
  const inUse = loginInUse ? "login" : keyConfigured ? "key" : void 0;
  const shownMethod = method ?? inUse ?? "login";
  const reported = signIn?.updated ?? 0;
  const waitingForPlugin = request !== void 0 && !request.timedOut;
  const currentSite = currentService === "somark-global" ? "global" : "cn";
  const currentSignIn = currentService === "somark-cn" || currentService === "somark-global" ? signInOf(current, currentSite) : void 0;
  const currentLogin = currentSignIn?.state === "signed-in" || currentSignIn?.state === "pending" || currentSignIn?.state === "failed" && currentSignIn.signedInAt > 0;
  (0, import_react.useEffect)(() => {
    setRequest((previous) => previous !== void 0 && previous.seen !== reported ? void 0 : previous);
  }, [reported]);
  (0, import_react.useEffect)(() => {
    if (request === void 0 || request.timedOut) return void 0;
    const timer = setTimeout(() => {
      setRequest((previous) => previous === request ? { ...previous, timedOut: true } : previous);
    }, ANSWER_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [request]);
  (0, import_react.useEffect)(() => {
    if (engaged && signIn?.state === "signed-in") {
      setEngaged(false);
      onSaved?.();
    }
  }, [engaged, signIn?.state]);
  if (activation && (current.service || current.baseURL) && !engaged) return null;
  function resetDraft() {
    setDraft(void 0);
    setKeyDraft("");
    setReplacingKey(false);
  }
  function startDraft(next) {
    return {
      revision: snapshot.revision,
      base: { service: current.service, baseURL: current.baseURL },
      ...draft,
      ...next
    };
  }
  function change(service2, privateURL2) {
    setDraft(startDraft({ service: service2, privateURL: privateURL2 }));
    setKeyDraft("");
    setReplacingKey(false);
    setMethod(void 0);
    setStatus("");
  }
  function expectedRevision() {
    if (draft === void 0) return snapshot.revision;
    const latest = form.getSnapshot();
    const untouched = latest.value?.service === draft.base.service && latest.value?.baseURL === draft.base.baseURL;
    return untouched ? latest.revision : draft.revision;
  }
  function selectService(next) {
    if (next !== currentService && (currentLogin || storedKey)) {
      setSwitching(next);
      return;
    }
    change(next, privateURL);
  }
  async function confirmSwitch() {
    const next = switching;
    setSwitching(void 0);
    if (!canEdit || next === void 0) return;
    const nextSite = next === "somark-global" ? "global" : next === "somark-cn" ? "cn" : "";
    const ops = [
      { op: "unset", path: ["apiKey"] },
      { op: "unset", path: ["apiKeyBaseURL"] },
      { op: "unset", path: ["apiKeySavedAt"] },
      { op: "set", path: ["loginSite"], value: nextSite },
      { op: "set", path: ["switchAttempt"], value: String(Date.now()) }
    ];
    if (next !== "private") {
      ops.push({ op: "set", path: ["service"], value: next }, { op: "set", path: ["baseURL"], value: SERVICE_PRESETS[next] });
    }
    setStatus("");
    setMethod(void 0);
    setRequest(nextSite ? { kind: "signIn", seen: signInOf(current, nextSite)?.updated ?? 0 } : void 0);
    try {
      const success = await form.mutate(ops, snapshot.revision);
      if (!success) throw new Error("Configuration write rejected");
      resetDraft();
      if (next === "private") change(next, "");
    } catch {
      setRequest(void 0);
      setStatus("failed");
    }
  }
  async function ask(kind) {
    if (!canEdit || !official) return;
    const ops = [
      { op: "set", path: ["loginSite"], value: site },
      { op: "set", path: [REQUEST_FIELDS[kind]], value: String(Date.now()) }
    ];
    if (kind === "signIn") {
      ops.unshift({ op: "set", path: ["service"], value: service }, { op: "set", path: ["baseURL"], value: address });
    }
    setStatus("");
    setRequest({ kind, seen: reported });
    try {
      const success = await form.mutate(ops, kind === "signIn" ? expectedRevision() : void 0);
      if (!success) throw new Error("Configuration write rejected");
      if (kind === "signIn") {
        resetDraft();
        if (activation) setEngaged(true);
      }
    } catch {
      setDraft((previous) => previous && { ...previous, revision: form.getSnapshot().revision });
      setRequest(void 0);
      setStatus("requestFailed");
    }
  }
  async function save(event) {
    event.preventDefault();
    if (!canSave) return;
    if (address === void 0) {
      setStatus("invalidURL");
      return;
    }
    setStatus("saving");
    try {
      const ops = [
        { op: "set", path: ["service"], value: service },
        { op: "set", path: ["baseURL"], value: address }
      ];
      if (nextKey) {
        ops.push({ op: "set", path: ["apiKey"], value: nextKey });
        ops.push({ op: "set", path: ["apiKeyBaseURL"], value: address });
        ops.push({ op: "set", path: ["apiKeySavedAt"], value: Math.floor(Date.now() / 1e3) });
      } else if (keyAddress && !current.apiKeyBaseURL) {
        ops.push({ op: "set", path: ["apiKeyBaseURL"], value: keyAddress });
      }
      const success = await form.mutate(ops, expectedRevision());
      if (!success) throw new Error("Configuration write rejected");
      resetDraft();
      setMethod(void 0);
      setEngaged(false);
      setStatus("saved");
      onSaved?.();
    } catch {
      setDraft((previous) => previous && { ...previous, revision: form.getSnapshot().revision });
      setStatus("failed");
    }
  }
  const inUseTag = /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Tag, { tone: "success" }, copy.inUse);
  let loginProblem;
  if (request?.timedOut) loginProblem = copy.noAnswer;
  else if (status === "requestFailed") loginProblem = copy.requestFailed;
  else if (!waitingForPlugin && signIn?.state === "failed") loginProblem = copy.why[signIn.reason] ?? copy.why.other;
  else if (!waitingForPlugin && signIn?.state === "signed-out" && signIn.reason === "ended") loginProblem = copy.why.ended;
  const problemDetail = loginProblem && signIn?.state === "failed" && signIn.reason === "refused" ? signIn.detail : void 0;
  let loginBody;
  if (waitingForPlugin && request.kind === "signIn") {
    loginBody = /* @__PURE__ */ import_react.default.createElement("div", { style: stateRow }, /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.StateDot, { state: "ongoing" }), copy.starting);
  } else if (signIn?.state === "pending") {
    loginBody = /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("div", { style: stateRow }, /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.StateDot, { state: "ongoing" }), copy.waiting), signIn.code && /* @__PURE__ */ import_react.default.createElement("span", { style: hintText }, copy.code, " ", /* @__PURE__ */ import_react.default.createElement("strong", { style: { fontSize: 14, letterSpacing: 1, color: "var(--dsw-alias-label-primary)" } }, signIn.code)), signIn.url && /* @__PURE__ */ import_react.default.createElement("a", { href: signIn.url, target: "_blank", rel: "noopener noreferrer", style: { ...hintText, color: "var(--dsw-alias-label-secondary)", textDecoration: "underline" } }, copy.openPage), /* @__PURE__ */ import_react.default.createElement("div", { style: actionRow }, /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "button", variant: "ghost", size: "sm", onClick: () => ask("cancel"), disabled: !canEdit || waitingForPlugin }, copy.cancelSignIn)));
  } else if (signedIn) {
    loginBody = /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("div", { style: stateRow }, /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.StateDot, { state: "done" }), /* @__PURE__ */ import_react.default.createElement("span", null, copy.signedIn), signIn.project && /* @__PURE__ */ import_react.default.createElement("span", { style: { color: "var(--dsw-alias-label-secondary)" } }, "\xB7 ", copy.project(signIn.project)), loginInUse && inUseTag), !loginInUse && /* @__PURE__ */ import_react.default.createElement("span", { style: hintText }, copy.keyNewer), /* @__PURE__ */ import_react.default.createElement("div", { style: actionRow }, /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "button", variant: "ghost", size: "sm", onClick: () => ask("signIn"), disabled: !canEdit || waitingForPlugin }, copy.switchProject), /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "button", variant: "ghost", size: "sm", onClick: () => ask("signOut"), disabled: !canEdit || waitingForPlugin }, copy.signOut)));
  } else {
    loginBody = /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("span", { style: bodyText }, copy.loginIntro), /* @__PURE__ */ import_react.default.createElement("div", { style: actionRow }, /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "button", variant: "primary", onClick: () => ask("signIn"), disabled: !canEdit || waitingForPlugin }, copy.signIn)));
  }
  const loginPanel = /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, loginProblem && /* @__PURE__ */ import_react.default.createElement("div", { role: "alert", style: { display: "grid", gap: 2 } }, /* @__PURE__ */ import_react.default.createElement("span", { style: errorText }, loginProblem), problemDetail && /* @__PURE__ */ import_react.default.createElement("span", { style: hintText }, problemDetail)), loginBody);
  const keyPanel = keyConfigured && !replacingKey ? /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("div", { style: { ...stateRow, justifyContent: "space-between" } }, /* @__PURE__ */ import_react.default.createElement("span", { style: { display: "inline-flex", gap: 8, alignItems: "center" } }, /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.StateDot, { state: "done" }), copy.keyConfigured, official && inUse === "key" && inUseTag), /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "button", variant: "ghost", size: "sm", onClick: () => setReplacingKey(true), disabled: !canEdit }, copy.replaceKey)), official && loginInUse && /* @__PURE__ */ import_react.default.createElement("span", { style: hintText }, copy.loginNewer)) : /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement(
    import_dsh_client_ui_primitives.Input,
    {
      id: keyId,
      type: "password",
      "aria-label": service === "private" ? copy.optionalKey : copy.viaKey,
      value: keyDraft,
      onChange: (event) => {
        setKeyDraft(event.target.value);
        setDraft(startDraft({ service, privateURL }));
        setStatus("");
      },
      placeholder: replacingKey || service === "private" ? copy.newKey : copy.keyPlaceholder,
      autoComplete: "off",
      autoFocus: replacingKey,
      spellCheck: false,
      disabled: !canEdit
    }
  ), official && !keyConfigured && /* @__PURE__ */ import_react.default.createElement("span", { style: hintText }, copy.keyEnvironment), official && loginInUse && /* @__PURE__ */ import_react.default.createElement("span", { style: hintText }, copy.loginNewer));
  const editor = /* @__PURE__ */ import_react.default.createElement("form", { onSubmit: save, style: { display: "grid", gap: 16, maxWidth: 560 } }, /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "grid", gap: 6 } }, /* @__PURE__ */ import_react.default.createElement("label", { htmlFor: serviceId, style: fieldLabel }, copy.field), /* @__PURE__ */ import_react.default.createElement(
    "select",
    {
      id: serviceId,
      value: service,
      disabled: !canEdit,
      onChange: (event) => selectService(event.target.value),
      "data-modal-autofocus": true,
      style: { ...fieldSurface, color: "var(--dsw-alias-label-primary)", minHeight: 33, paddingInline: 8, font: "inherit", fontSize: 14, width: "100%" }
    },
    /* @__PURE__ */ import_react.default.createElement("option", { value: "", disabled: true }, copy.placeholder),
    SERVICES.map((id) => /* @__PURE__ */ import_react.default.createElement("option", { key: id, value: id }, copy[id]))
  ), service && service !== "private" && /* @__PURE__ */ import_react.default.createElement("span", { style: hintText }, copy.address(baseURL))), service === "private" && /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "grid", gap: 6 } }, /* @__PURE__ */ import_react.default.createElement("label", { htmlFor: urlId, style: fieldLabel }, copy.privateAddress), /* @__PURE__ */ import_react.default.createElement(
    import_dsh_client_ui_primitives.Input,
    {
      id: urlId,
      value: baseURL,
      disabled: !canEdit,
      placeholder: "http://localhost:8080/api/v1",
      onChange: (event) => change(service, event.target.value),
      spellCheck: false
    }
  )), /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "grid", gap: 6 } }, /* @__PURE__ */ import_react.default.createElement("span", { style: fieldLabel }, copy.optionalKey), keyPanel)), free && /* @__PURE__ */ import_react.default.createElement("span", { style: bodyText }, copy.free), official && /* @__PURE__ */ import_react.default.createElement("div", { role: "group", "aria-labelledby": `${methodId}-heading`, style: { display: "grid", gap: 8 } }, /* @__PURE__ */ import_react.default.createElement("span", { id: `${methodId}-heading`, style: fieldLabel }, copy.connection), /* @__PURE__ */ import_react.default.createElement(
    import_dsh_client_ui_primitives.SegmentedControl,
    {
      id: methodId,
      label: copy.connectionLabel,
      value: shownMethod,
      options: [
        { value: "login", label: copy.viaLogin },
        { value: "key", label: copy.viaKey }
      ],
      onChange: (next) => {
        setMethod(next);
        setStatus("");
      }
    }
  ), /* @__PURE__ */ import_react.default.createElement("div", { id: `${methodId}-${shownMethod}-panel`, role: "tabpanel", "aria-labelledby": `${methodId}-${shownMethod}`, style: panelSurface }, shownMethod === "login" ? loginPanel : keyPanel)), snapshot.status === "unavailable" || snapshot.status === "ready" && !snapshot.writable ? /* @__PURE__ */ import_react.default.createElement("span", { role: "status", style: hintText }, copy.unavailable) : null, (status === "failed" || status === "invalidURL") && /* @__PURE__ */ import_react.default.createElement("span", { role: "alert", style: errorText }, copy[status]), (activation || hasChanges || replacingKey || saving) && /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "flex", gap: 8, justifyContent: "flex-end", alignItems: "center" } }, /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "button", variant: "ghost", onClick: activation ? onDismiss : () => {
    resetDraft();
    setStatus("");
  }, disabled: saving }, activation ? copy.later : copy.cancel), (!official || shownMethod === "key" || hasChanges || saving) && /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "submit", variant: "primary", disabled: !canSave }, saving ? copy.saving : copy.save)), switching !== void 0 && /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Modal, { open: true, title: copy.switchTitle(copy[switching]), closeLabel: copy.close, onClose: () => setSwitching(void 0) }, /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "grid", gap: 8 } }, /* @__PURE__ */ import_react.default.createElement("span", { style: bodyText }, copy.switchIntro(copy[currentService])), currentLogin && /* @__PURE__ */ import_react.default.createElement("span", { style: bodyText }, "\xB7 ", copy.switchSignOut), storedKey && /* @__PURE__ */ import_react.default.createElement("span", { style: bodyText }, "\xB7 ", copy.switchKey), (switching === "somark-cn" || switching === "somark-global") && /* @__PURE__ */ import_react.default.createElement("span", { style: bodyText }, copy.switchThenLogin), /* @__PURE__ */ import_react.default.createElement("span", { style: hintText }, copy.switchEnv), /* @__PURE__ */ import_react.default.createElement("div", { style: { ...actionRow, justifyContent: "flex-end", marginTop: 8 } }, /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "button", variant: "ghost", onClick: () => setSwitching(void 0) }, copy.cancel), /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "button", variant: "primary", onClick: confirmSwitch }, switching === "somark-cn" || switching === "somark-global" ? copy.switchConfirmLogin : copy.switchConfirm)))), /* @__PURE__ */ import_react.default.createElement("span", { role: "status", style: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" } }, status === "saved" ? copy.saved : ""));
  return activation ? /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Modal, { open: true, title: copy.title, closeLabel: copy.close, onClose: saving ? () => {
  } : onDismiss }, editor) : /* @__PURE__ */ import_react.default.createElement("section", { style: { display: "grid", gap: 12 }, "aria-label": copy.title }, editor);
}
var inject = ["slots", "configForms"];
function apply(ctx) {
  const form = ctx.configForms.get(entryId);
  const settings = ctx.configForms.describe();
  const activationSlot = "plugins.bundle.activation";
  const configurationSlot = "plugins.bundle.config";
  ctx.effect(() => ctx.slots.inject(activationSlot, () => ctx.slots.register(
    { name: activationSlot, id: packageName, key: packageName },
    ({ onDismiss, onOpenDetails }) => /* @__PURE__ */ import_react.default.createElement(ServiceSettings, { form, settings, onDismiss, onSaved: onOpenDetails })
  )));
  ctx.effect(() => ctx.slots.inject(configurationSlot, () => ctx.slots.register(
    { name: configurationSlot, id: packageName, key: packageName },
    () => /* @__PURE__ */ import_react.default.createElement(ServiceSettings, { form, settings })
  )));
}
return module.exports;
} });
