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
var fieldSurface = {
  border: "0.5px solid var(--dsw-alias-border-l4)",
  borderRadius: "var(--dsw-radius-md)",
  background: "var(--dsw-alias-bg-layer-1)"
};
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
    noKey: "\u65E0\u9700 API Key",
    keyConfigured: "\u5DF2\u914D\u7F6E",
    replaceKey: "\u66F4\u6362",
    optionalKey: "API Key\uFF08\u9009\u586B\uFF09",
    keyPlaceholder: "\u8F93\u5165\u6240\u9009\u7AD9\u70B9\u7684 API Key",
    keyEnvironment: "\u4E5F\u53EF\u901A\u8FC7 SOMARK_API_KEY \u914D\u7F6E\u3002",
    newKey: "\u8F93\u5165\u65B0\u7684 API Key",
    invalidURL: "\u8BF7\u8F93\u5165\u6709\u6548\u7684 HTTP \u6216 HTTPS \u63A5\u53E3\u670D\u52A1\u5730\u5740\u3002",
    failed: "\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5\u3002",
    unavailable: "\u5F53\u524D\u914D\u7F6E\u4E0D\u53EF\u7F16\u8F91\u3002",
    signIn: "\u767B\u5F55\u5E76\u9009\u62E9\u9879\u76EE",
    signingIn: "\u6B63\u5728\u6253\u5F00\u6D4F\u89C8\u5668\uFF0C\u8BF7\u5728\u9875\u9762\u4E0A\u767B\u5F55\u5E76\u9009\u62E9\u9879\u76EE\u3002",
    signInFailed: "\u767B\u5F55\u6CA1\u6709\u53D1\u8D77\uFF0C\u8BF7\u91CD\u8BD5\u3002",
    signOut: "\u9000\u51FA\u767B\u5F55",
    signedOut: "\u5DF2\u9000\u51FA\u767B\u5F55\u3002",
    signOutFailed: "\u9000\u51FA\u767B\u5F55\u6CA1\u6709\u5B8C\u6210\uFF0C\u8BF7\u91CD\u8BD5\u3002",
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
    noKey: "No API key required",
    keyConfigured: "Configured",
    replaceKey: "Replace",
    optionalKey: "API Key (optional)",
    keyPlaceholder: "Enter the API key for this site",
    keyEnvironment: "You can also set SOMARK_API_KEY.",
    newKey: "Enter a new API key",
    invalidURL: "Enter a valid HTTP or HTTPS API address.",
    failed: "Could not save. Please try again.",
    unavailable: "This configuration is read-only.",
    signIn: "Sign in and choose a project",
    signingIn: "Opening the browser. Sign in there and choose a project.",
    signInFailed: "Could not start sign-in. Please try again.",
    signOut: "Sign out",
    signedOut: "Signed out.",
    signOutFailed: "Could not sign out. Please try again.",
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
  const serviceId = (0, import_react.useId)();
  const urlId = (0, import_react.useId)();
  const keyId = (0, import_react.useId)();
  const current = snapshot.value ?? {};
  const activation = onDismiss !== void 0;
  if (activation && (current.service || current.baseURL)) return null;
  const currentService = current.service || (current.baseURL ? Object.keys(SERVICE_PRESETS).find((service2) => SERVICE_PRESETS[service2] === current.baseURL) ?? "private" : "");
  const currentAddress = validAddress(currentService, current.baseURL);
  const service = draft?.service ?? currentService;
  const privateURL = draft?.privateURL ?? (currentService === "private" ? current.baseURL : "") ?? "";
  const baseURL = service === "private" ? privateURL : SERVICE_PRESETS[service] ?? "";
  const address = validAddress(service, baseURL);
  const free = address === SERVICE_PRESETS["oxr-free"];
  const official = service === "somark-cn" || service === "somark-global";
  const storedKey = view?.namespaces.find((row) => row.ns === entryId)?.secrets?.some((secret) => secret.path.length === 1 && secret.path[0] === "apiKey" && secret.set);
  const keyAddress = storedKey ? current.apiKeyBaseURL || currentAddress : void 0;
  const keyConfigured = keyAddress !== void 0 && keyAddress === address;
  const saving = status === "saving";
  const canEdit = snapshot.status === "ready" && snapshot.writable && !saving;
  const nextKey = free ? "" : keyDraft.trim();
  const hasChanges = nextKey !== "" || draft !== void 0 && (service !== currentService || service === "private" && (address ?? privateURL.trim()) !== (currentAddress ?? current.baseURL?.trim() ?? ""));
  const canSave = canEdit && Boolean(service) && hasChanges;
  function resetDraft() {
    setDraft(void 0);
    setKeyDraft("");
    setReplacingKey(false);
  }
  function change(service2, privateURL2) {
    setDraft({ service: service2, privateURL: privateURL2, revision: draft?.revision ?? snapshot.revision });
    setKeyDraft("");
    setReplacingKey(false);
    setStatus("");
  }
  async function signIn() {
    if (!canEdit || !official) return;
    setStatus("signingIn");
    try {
      const success = await form.mutate([
        { op: "set", path: ["service"], value: service },
        { op: "set", path: ["baseURL"], value: address },
        { op: "set", path: ["loginSite"], value: service === "somark-global" ? "ai" : "cn" },
        { op: "set", path: ["loginAttempt"], value: String(Date.now()) }
      ], draft?.revision ?? snapshot.revision);
      if (!success) throw new Error("Configuration write rejected");
      resetDraft();
    } catch {
      setStatus("signInFailed");
    }
  }
  async function signOut() {
    if (!canEdit || !official) return;
    try {
      const success = await form.mutate([
        { op: "set", path: ["loginSite"], value: service === "somark-global" ? "ai" : "cn" },
        { op: "set", path: ["logoutAttempt"], value: String(Date.now()) }
      ], draft?.revision ?? snapshot.revision);
      if (!success) throw new Error("Configuration write rejected");
      setStatus("signedOut");
    } catch {
      setStatus("signOutFailed");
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
      const success = await form.mutate(ops, draft?.revision ?? snapshot.revision);
      if (!success) throw new Error("Configuration write rejected");
      resetDraft();
      setStatus("saved");
      onSaved?.();
    } catch {
      setDraft((previous) => previous && { ...previous, revision: form.getSnapshot().revision });
      setStatus("failed");
    }
  }
  const editor = /* @__PURE__ */ import_react.default.createElement("form", { onSubmit: save, style: { display: "grid", gap: 12, maxWidth: 560 } }, /* @__PURE__ */ import_react.default.createElement("label", { htmlFor: serviceId }, copy.field), /* @__PURE__ */ import_react.default.createElement(
    "select",
    {
      id: serviceId,
      value: service,
      disabled: !canEdit,
      onChange: (event) => change(event.target.value, privateURL),
      "data-modal-autofocus": true,
      style: { ...fieldSurface, color: "var(--dsw-alias-label-primary)", minHeight: 33, paddingInline: 8, font: "inherit", fontSize: 14, width: "100%" }
    },
    /* @__PURE__ */ import_react.default.createElement("option", { value: "", disabled: true }, copy.placeholder),
    SERVICES.map((id) => /* @__PURE__ */ import_react.default.createElement("option", { key: id, value: id }, copy[id]))
  ), service && /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("label", { htmlFor: urlId }, "baseURL"), /* @__PURE__ */ import_react.default.createElement(
    import_dsh_client_ui_primitives.Input,
    {
      id: urlId,
      value: baseURL,
      readOnly: service !== "private",
      disabled: !canEdit,
      placeholder: "http://localhost:8080/api/v1",
      onChange: (event) => change(service, event.target.value),
      spellCheck: false
    }
  ), free ? /* @__PURE__ */ import_react.default.createElement("span", null, copy.noKey) : /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("label", { htmlFor: !keyConfigured || replacingKey ? keyId : void 0 }, service === "private" ? copy.optionalKey : "API Key"), keyConfigured && !replacingKey ? /* @__PURE__ */ import_react.default.createElement("div", { style: { ...fieldSurface, display: "flex", gap: 8, alignItems: "center", justifyContent: "space-between", minHeight: 32, paddingInline: 8 } }, /* @__PURE__ */ import_react.default.createElement("span", { style: { display: "inline-flex", gap: 6, alignItems: "center", fontSize: 14, color: "var(--dsw-alias-label-secondary)" } }, /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.StateDot, { state: "done" }), copy.keyConfigured), /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "button", variant: "ghost", size: "sm", onClick: () => setReplacingKey(true), disabled: !canEdit }, copy.replaceKey)) : /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement(
    import_dsh_client_ui_primitives.Input,
    {
      id: keyId,
      type: "password",
      value: keyDraft,
      onChange: (event) => {
        setKeyDraft(event.target.value);
        setDraft((previous) => previous ?? { service, privateURL, revision: snapshot.revision });
        setStatus("");
      },
      placeholder: replacingKey || service === "private" ? copy.newKey : copy.keyPlaceholder,
      autoComplete: "off",
      autoFocus: replacingKey,
      spellCheck: false,
      disabled: !canEdit
    }
  ), service !== "private" && !keyConfigured && /* @__PURE__ */ import_react.default.createElement("span", null, copy.keyEnvironment)), official && /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "flex", gap: 8, alignItems: "center" } }, /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "button", variant: "ghost", onClick: signIn, disabled: !canEdit || status === "signingIn" }, copy.signIn), /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "button", variant: "ghost", size: "sm", onClick: signOut, disabled: !canEdit }, copy.signOut)), (status === "signingIn" || status === "signedOut") && /* @__PURE__ */ import_react.default.createElement("span", { role: "status" }, copy[status])))), snapshot.status === "unavailable" || snapshot.status === "ready" && !snapshot.writable ? /* @__PURE__ */ import_react.default.createElement("span", { role: "status" }, copy.unavailable) : null, (status === "failed" || status === "invalidURL" || status === "signInFailed" || status === "signOutFailed") && /* @__PURE__ */ import_react.default.createElement("span", { role: "alert" }, copy[status]), (activation || hasChanges || replacingKey || saving) && /* @__PURE__ */ import_react.default.createElement("div", { style: { display: "flex", gap: 8, justifyContent: "flex-end", alignItems: "center" } }, /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "button", variant: "ghost", onClick: activation ? onDismiss : () => {
    resetDraft();
    setStatus("");
  }, disabled: saving }, activation ? copy.later : copy.cancel), /* @__PURE__ */ import_react.default.createElement(import_dsh_client_ui_primitives.Button, { type: "submit", variant: "primary", disabled: !canSave }, saving ? copy.saving : copy.save)), /* @__PURE__ */ import_react.default.createElement("span", { role: "status", style: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" } }, status === "saved" ? copy.saved : ""));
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
