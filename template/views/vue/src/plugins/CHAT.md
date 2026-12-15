Most of the logic is already framework-agnostic; what’s Vue-tied is mostly the glue (app.use() install, globalProperties, declare module "vue", and Vue/router types). Per plugin:
Plugin	Core logic agnostic?	Vue-tied parts	Portability
axios.ts	Yes (100%)	None	Already agnostic.
browserDetect.ts	Yes (UA detection is plain booleans)	computed() from Vue, install(app), declare module "vue", returns ComputedRef	Easy: export plain values/functions in core; Vue adapter wraps as computed/plugin if you want.
dialog.ts	Yes (DOM-only)	install(app), declare module "vue"	Easy: core = dialog object; Vue adapter only adds app.config.globalProperties.$dialog.
pulse.ts	Yes (socket.io client is plain TS)	install(app), declare module "vue", App type	Easy: core = createPulse()/pulse; Vue adapter is just install/typing.
routeProgress.ts	Mostly (DOM bar is plain)	vue-router Router type + beforeEach/afterEach/onError	Medium: split bar DOM logic (core) from router hook wiring (adapter per router: vue-router, react-router, sveltekit, etc.).
gum.ts	Partially	ref/reactive/computed/watch/nextTick/toRaw, vue-router, onScopeDispose, Vue plugin install	Hardest: extract pure core (execute/normalize/remember-storage/scroll/config) + Vue adapter; other frameworks get their own adapter.
Can all be made framework-agnostic? Yes, with the same pattern:
- plugins/<name>/core.ts — pure TS/DOM, no framework imports.
- plugins/<name>/vue.ts (or index.ts) — thin Vue adapter (install, typings, reactivity/router binding).
- later react.ts / svelte.ts etc. only where needed.
Practical note: for axios/dialog/pulse/browserDetect, the "core" is basically the file already; you’d mostly just move Vue install/typing into a small vue entry. routeProgress needs a router-specific hook per framework. gum is the real split work. Also keep existing @/plugins/x import paths stable by re-exporting from the adapter index.