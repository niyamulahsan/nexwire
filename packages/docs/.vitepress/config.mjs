import { defineConfig } from "vitepress";

const navIcon = (icon, label) =>
  `<span class="vp-nav-icon-wrap"><span class="vp-nav-icon"><i class="bi ${icon}"></i></span><span>${label}</span></span>`;

const icons = {
  home: "bi-house",
  zap: "bi-lightning-charge",
  layered: "bi-layers",
  api: "bi-braces",
  cli: "bi-terminal",
  rocket: "bi-rocket-takeoff",
  book: "bi-book",
  info: "bi-info-circle",
  compass: "bi-compass",
  cube: "bi-box-seam",
  settings: "bi-gear",
  globe: "bi-globe2",
  grid4: "bi-grid",
  route: "bi-signpost-split",
  pencil: "bi-pencil",
  database: "bi-database",
  lock: "bi-lock",
  flask: "bi-flask",
  gauge: "bi-speedometer2",
  inbox: "bi-inbox",
  clock: "bi-clock-history",
  radio: "bi-broadcast",
  bell: "bi-bell",
  databaseZap: "bi-database-gear",
  fingerprint: "bi-fingerprint",
  folder: "bi-folder2-open",
  badge: "bi-patch-check",
  list: "bi-list-ul",
  file: "bi-file-earmark",
  layout: "bi-window",
  play: "bi-play-circle",
  puzzle: "bi-puzzle",
  brush: "bi-brush",
  message: "bi-chat-dots",
  arrows: "bi-arrow-left-right",
  terminal: "bi-terminal",
  monitor: "bi-display",
  server: "bi-hdd-network",
  map: "bi-map",
  link: "bi-link-45deg",
  calendar: "bi-calendar3",
  hash: "bi-hash",
  eye: "bi-eye",
  boxes: "bi-boxes",
  shield: "bi-shield-check",
  slug: "bi-type",
  waves: "bi-water",
  letter: "bi-envelope",
  pencilSquare: "bi-pencil-square",
  layers: "bi-layers",
  nut: "bi-nut",
  checks: "bi-check2-square",
  fileText: "bi-file-earmark-text",
  film: "bi-film",
  uploadCloud: "bi-cloud-upload",
  download: "bi-download",
  sparkles: "bi-stars",
  slider: "bi-sliders",
  support: "bi-life-preserver",
  cookie: "bi-cookie",
  key: "bi-key",
  wrench: "bi-wrench-adjustable",
  sigma: "bi-calculator",
  code: "bi-code-slash",
  percent: "bi-percent",
};

const mi = (key, label) => navIcon(icons[key], label);

const config = defineConfig({
  base: "/nexwire/",
  title: "nexwire",
  description: "Full-stack TypeScript framework with Hono or Express, Vue 3, and Drizzle ORM",
  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: "/nexwire/favicon.svg" }],
    ["link", { rel: "icon", type: "image/png", sizes: "32x32", href: "/nexwire/nexwire-logo.png" }],
    ["link", { rel: "icon", href: "/nexwire/favicon.ico", sizes: "any" }],
    ["link", { rel: "apple-touch-icon", sizes: "180x180", href: "/nexwire/nexwire-logo.png" }],
  ],
  themeConfig: {
    logo: "/nexwire-logo.png",
    siteTitle: false,
    nav: [
      { text: mi("home", "Home"), link: "/" },
      { text: mi("zap", "Quick Start"), link: "/guide/quick-start" },
      { text: mi("layered", "Guide"), link: "/guide/introduction" },
      { text: mi("api", "API"), link: "/api/index", activeMatch: "/api/" },
      { text: mi("cli", "CLI"), link: "/cli/reference" },
      { text: mi("rocket", "Deploy"), link: "/deploy/overview" },
    ],
    sidebar: {
      "/guide/": [
        {
          text: mi("sparkles", "Getting Started"),
          items: [
            { text: mi("info", "Introduction"), link: "/guide/introduction" },
            { text: mi("zap", "Quick Start"), link: "/guide/quick-start" },
            { text: mi("sparkles", "AI Agents"), link: "/guide/ai-agents" },
          ],
        },
        {
          text: mi("compass", "Essentials"),
          items: [
            { text: mi("layered", "Architecture"), link: "/guide/architecture" },
            { text: mi("globe", "Environment"), link: "/guide/env" },
            { text: mi("settings", "Configuration"), link: "/guide/configuration" },
            { text: mi("route", "Routing"), link: "/guide/routing" },
            { text: mi("zap", "Fastify Engine"), link: "/guide/fastify" },
            { text: mi("layered", "Middleware"), link: "/guide/middleware" },
            { text: mi("book", "OpenAPI"), link: "/guide/openapi" },
            { text: mi("grid4", "Modules"), link: "/guide/modules" },
            { text: mi("grid4", "Convention"), link: "/guide/conventions" },
            { text: mi("database", "Database"), link: "/guide/database" },
            { text: mi("lock", "Authentication"), link: "/guide/auth" },
            { text: mi("puzzle", "Providers"), link: "/guide/providers" },
            { text: mi("flask", "Unit Testing"), link: "/guide/testing" },
          ],
        },
        {
          text: mi("slider", "Services"),
          items: [
            { text: mi("gauge", "Cache"), link: "/guide/cache" },
            { text: mi("inbox", "Queue & Events"), link: "/guide/events-queue" },
            { text: mi("clock", "Scheduler"), link: "/guide/scheduler" },
            { text: mi("radio", "Realtime"), link: "/guide/realtime" },
            { text: mi("bell", "Notifications"), link: "/guide/notification" },
            { text: mi("folder", "Storage"), link: "/guide/storage" },
            { text: mi("fingerprint", "Session"), link: "/guide/session" },
            { text: mi("gauge", "Rate Limiter"), link: "/guide/rate-limiter" },
          ],
        },
        {
          text: mi("support", "Support"),
          items: [
            { text: mi("cookie", "Cookie"), link: "/guide/support/cookie" },
            { text: mi("key", "JWT"), link: "/guide/support/jwt" },
            { text: mi("fileText", "Logger"), link: "/guide/support/logger" },
            { text: mi("letter", "Mail"), link: "/guide/support/mail" },
            { text: mi("shield", "Password"), link: "/guide/support/password" },
            { text: mi("link", "URL"), link: "/guide/support/url" },
            { text: mi("inbox", "Upload"), link: "/guide/support/upload" },
          ],
        },
        {
          text: mi("monitor", "UI"),
          items: [
            {
              text: mi("boxes", "Vue"),
              collapsed: false,
              items: [
                { text: mi("eye", "Overview"), link: "/guide/resources/vue/" },
                { text: mi("play", "Entry Point"), link: "/guide/resources/vue/entry-point" },
                { text: mi("settings", "Vite Config"), link: "/guide/resources/vue/vite-config" },
                { text: mi("route", "Router"), link: "/guide/resources/vue/router" },
                { text: mi("fileText", "Pages"), link: "/guide/resources/vue/pages" },
                { text: mi("layout", "Layouts"), link: "/guide/resources/vue/layouts" },
                {
                  text: mi("puzzle", "Plugins"),
                  items: [
                    { text: mi("brush", "Gum"), link: "/guide/resources/vue/gum" },
                    { text: mi("radio", "Pulse"), link: "/guide/resources/vue/pulse" },
                    { text: mi("message", "Dialog"), link: "/guide/resources/vue/dialog" },
                    { text: mi("arrows", "Axios"), link: "/guide/resources/vue/axios" },
                  ],
                },
                { text: mi("database", "Stores"), link: "/guide/resources/vue/stores" },
                { text: mi("puzzle", "Composables"), link: "/guide/resources/vue/composables" },
                { text: mi("boxes", "Components"), link: "/guide/resources/vue/components" },
                { text: mi("bell", "Notifications"), link: "/guide/resources/vue/notifications" },
                { text: mi("wrench", "Helpers"), link: "/guide/resources/vue/helpers" },
              ],
            },
            {
              text: mi("code", "React"),
              collapsed: true,
              items: [
                { text: mi("eye", "Overview"), link: "/guide/resources/react/" },
                { text: mi("play", "Entry Point"), link: "/guide/resources/react/entry-point" },
                { text: mi("settings", "Vite Config"), link: "/guide/resources/react/vite-config" },
                { text: mi("route", "Router"), link: "/guide/resources/react/router" },
                { text: mi("fileText", "Pages"), link: "/guide/resources/react/pages" },
                { text: mi("layout", "Layouts"), link: "/guide/resources/react/layouts" },
                {
                  text: mi("puzzle", "Plugins"),
                  items: [
                    { text: mi("brush", "Gum"), link: "/guide/resources/react/gum" },
                    { text: mi("radio", "Pulse"), link: "/guide/resources/react/pulse" },
                    { text: mi("message", "Dialog"), link: "/guide/resources/react/dialog" },
                    { text: mi("arrows", "Axios"), link: "/guide/resources/react/axios" },
                  ],
                },
                { text: mi("database", "Stores"), link: "/guide/resources/react/stores" },
                { text: mi("puzzle", "Composables"), link: "/guide/resources/react/composables" },
                { text: mi("boxes", "Components"), link: "/guide/resources/react/components" },
                { text: mi("bell", "Notifications"), link: "/guide/resources/react/notifications" },
                { text: mi("wrench", "Helpers"), link: "/guide/resources/react/helpers" },
                { text: mi("checks", "Validation"), link: "/guide/resources/react/validation" },
                { text: mi("folder", "Assets"), link: "/guide/resources/react/assets" },
              ],
            },
            {
              text: mi("code", "Preact"),
              collapsed: true,
              items: [
                { text: mi("eye", "Overview"), link: "/guide/resources/preact/" },
                { text: mi("play", "Entry Point"), link: "/guide/resources/preact/entry-point" },
                { text: mi("settings", "Vite Config"), link: "/guide/resources/preact/vite-config" },
                { text: mi("route", "Router"), link: "/guide/resources/preact/router" },
                { text: mi("fileText", "Pages"), link: "/guide/resources/preact/pages" },
                { text: mi("layout", "Layouts"), link: "/guide/resources/preact/layouts" },
                {
                  text: mi("puzzle", "Plugins"),
                  items: [
                    { text: mi("brush", "Gum"), link: "/guide/resources/preact/gum" },
                    { text: mi("radio", "Pulse"), link: "/guide/resources/preact/pulse" },
                    { text: mi("message", "Dialog"), link: "/guide/resources/preact/dialog" },
                    { text: mi("arrows", "Axios"), link: "/guide/resources/preact/axios" },
                  ],
                },
                { text: mi("database", "Stores"), link: "/guide/resources/preact/stores" },
                { text: mi("puzzle", "Composables"), link: "/guide/resources/preact/composables" },
                { text: mi("boxes", "Components"), link: "/guide/resources/preact/components" },
                { text: mi("bell", "Notifications"), link: "/guide/resources/preact/notifications" },
                { text: mi("wrench", "Helpers"), link: "/guide/resources/preact/helpers" },
                { text: mi("checks", "Validation"), link: "/guide/resources/preact/validation" },
                { text: mi("folder", "Assets"), link: "/guide/resources/preact/assets" },
              ],
            },
            {
              text: mi("code", "Solid"),
              collapsed: true,
              items: [
                { text: mi("eye", "Overview"), link: "/guide/resources/solid/" },
                { text: mi("play", "Entry Point"), link: "/guide/resources/solid/entry-point" },
                { text: mi("settings", "Vite Config"), link: "/guide/resources/solid/vite-config" },
                { text: mi("route", "Router"), link: "/guide/resources/solid/router" },
                { text: mi("fileText", "Pages"), link: "/guide/resources/solid/pages" },
                { text: mi("layout", "Layouts"), link: "/guide/resources/solid/layouts" },
                {
                  text: mi("puzzle", "Plugins"),
                  items: [
                    { text: mi("brush", "Gum"), link: "/guide/resources/solid/gum" },
                    { text: mi("radio", "Pulse"), link: "/guide/resources/solid/pulse" },
                    { text: mi("message", "Dialog"), link: "/guide/resources/solid/dialog" },
                    { text: mi("arrows", "Axios"), link: "/guide/resources/solid/axios" },
                  ],
                },
                { text: mi("database", "Stores"), link: "/guide/resources/solid/stores" },
                { text: mi("puzzle", "Composables"), link: "/guide/resources/solid/composables" },
                { text: mi("boxes", "Components"), link: "/guide/resources/solid/components" },
                { text: mi("bell", "Notifications"), link: "/guide/resources/solid/notifications" },
                { text: mi("wrench", "Helpers"), link: "/guide/resources/solid/helpers" },
                { text: mi("checks", "Validation"), link: "/guide/resources/solid/validation" },
                { text: mi("folder", "Assets"), link: "/guide/resources/solid/assets" },
              ],
            },
          ],
        },
        {
          text: mi("boxes", "Others"),
          items: [
            {
              text: mi("calendar", "Date"),
              items: [
                { text: mi("calendar", "luxon"), link: "/guide/others/date" }
              ]
            },
            {
              text: mi("boxes", "lodash"),
              items: [
                { text: mi("slug", "String"), link: "/guide/others/string" },
                { text: mi("list", "Array"), link: "/guide/others/array" },
                { text: mi("boxes", "Collection"), link: "/guide/others/collection" },
                { text: mi("sigma", "Function"), link: "/guide/others/function" },
                { text: mi("code", "Lang"), link: "/guide/others/lang" },
                { text: mi("percent", "Math"), link: "/guide/others/math" },
                { text: mi("hash", "Number"), link: "/guide/others/number" },
                { text: mi("cube", "Object"), link: "/guide/others/object" },
                { text: mi("wrench", "Util"), link: "/guide/others/util" },
              ]
            }
          ],
        },
        { text: mi("fileText", "Changelog"), link: "/changelog" },
      ],
      "/cli/": [
        { text: mi("terminal", "CLI Reference"), link: "/cli/reference" },
        { text: mi("puzzle", "Module Commands"), link: "/cli/module" },
        { text: mi("shield", "Middleware Commands"), link: "/cli/middleware" },
        { text: mi("list", "Provider Commands"), link: "/cli/provider" },
        { text: mi("database", "Database Commands"), link: "/cli/database" },
        { text: mi("play", "Runtime Commands"), link: "/cli/runtime" },
        { text: mi("rocket", "Deploy Commands"), link: "/cli/deploy" },
        { text: mi("fileText", "Changelog"), link: "/changelog" },
      ],
      "/deploy/": [
        { text: mi("map", "Overview"), link: "/deploy/overview" },
        { text: mi("monitor", "Local Deploy"), link: "/deploy/local" },
        { text: mi("server", "Remote Deploy"), link: "/deploy/remote" },
        { text: mi("fileText", "Changelog"), link: "/changelog" },
      ],
      "/api/": [
        {
          text: mi("compass", "API Reference"), items: [
            { text: mi("list", "Overview"), link: "/api/index" },
          ]
        },
        {
          text: mi("route", "Routing & OpenAPI"),
          items: [
            { text: mi("layered", "createRouter"), link: "/api/createRouter" },
            { text: mi("route", "createRoute"), link: "/api/createRoute" },
            { text: mi("boxes", "group"), link: "/api/group" },
            { text: mi("fileText", "z"), link: "/api/z" },
            { text: mi("file", "jsonContent"), link: "/api/jsonContent" },
            { text: mi("hash", "HttpStatusCodes"), link: "/api/HttpStatusCodes" },
          ],
        },
        {
          text: mi("checks", "Validation"),
          items: [{ text: mi("checks", "validate"), link: "/api/validate" }],
        },
        {
          text: mi("database", "Database"),
          items: [
            { text: mi("database", "database"), link: "/api/database" },
            { text: mi("database", "db"), link: "/api/db" },
            { text: mi("list", "paginate"), link: "/api/paginate" },
            { text: mi("compass", "paginateModel"), link: "/api/paginateModel" },
            { text: mi("sigma", "paginateQuery"), link: "/api/paginateQuery" },
            { text: mi("grid4", "paginateTable"), link: "/api/paginateTable" },
          ],
        },
        {
          text: mi("databaseZap", "Cache"),
          items: [{ text: mi("gauge", "cache"), link: "/api/cache" }],
        },
        {
          text: mi("bell", "Events & Queue"),
          items: [
            { text: mi("terminal", "command"), link: "/api/command" },
            { text: mi("play", "dispatchCommand"), link: "/api/dispatchCommand" },
            { text: mi("bell", "dispatchEvent"), link: "/api/dispatchEvent" },
            { text: mi("inbox", "queue"), link: "/api/queue" },
            { text: mi("zap", "queueJob"), link: "/api/queueJob" },
            { text: mi("badge", "shouldQueue"), link: "/api/shouldQueue" },
          ],
        },
        {
          text: mi("radio", "Realtime & Scheduler"),
          items: [
            { text: mi("radio", "broadcast"), link: "/api/broadcast" },
            { text: mi("clock", "defineSchedule"), link: "/api/defineSchedule" },
            { text: mi("fingerprint", "session"), link: "/api/session" },
            { text: mi("waves", "notify"), link: "/api/notify" },
          ],
        },
        {
          text: mi("folder", "Storage"),
          items: [
            { text: mi("layered", "Overview"), link: "/api/storage/" },
            { text: mi("film", "Media Streaming"), link: "/api/storage/media-streaming" },
            { text: mi("fileText", "Read Stored File"), link: "/api/storage/read-stored-file" },
            { text: mi("uploadCloud", "Large Import"), link: "/api/storage/large-import" },
            { text: mi("download", "Generate & Download"), link: "/api/storage/generate-and-download" },
            { text: mi("inbox", "upload"), link: "/api/upload" },
          ],
        },
        {
          text: mi("wrench", "Support"),
          items: [
            { text: mi("shield", "password"), link: "/api/password" },
            { text: mi("key", "jwt"), link: "/api/jwt" },
            { text: mi("cookie", "cookie"), link: "/api/cookie" },
            { text: mi("letter", "mail"), link: "/api/mail" },
            { text: mi("fileText", "logger"), link: "/api/logger" },
            { text: mi("link", "urls"), link: "/api/urls" },
            { text: mi("boxes", "lodash"), link: "/api/lodash" },
          ],
        },
        {
          text: mi("puzzle", "Providers"),
          items: [
            { text: mi("checks", "registerProvider"), link: "/api/registerProvider" },
            { text: mi("list", "getProvider"), link: "/api/getProvider" },
          ],
        },
        { text: mi("fileText", "Changelog"), link: "/changelog" },
      ],
    },
    socialLinks: [
      { icon: "github", link: "https://github.com/niyamulahsan/nexwire" },
    ],
    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © 2026-present nexwire",
    },
    search: { provider: "local" },
    outline: { label: "On this page" },
    docFooter: { prev: "Previous", next: "Next" },
    lastUpdated: { text: "Last updated" },
    returnToTopLabel: "Return to top",
    sidebarMenuLabel: "Menu",
    darkModeSwitchLabel: "Appearance",
    lightModeSwitchTitle: "Switch to light mode",
    darkModeSwitchTitle: "Switch to dark mode",
  },
});

// The changelog page sits outside every sidebar section, so it matches no prefix
// and would otherwise render with no sidebar at all. It reuses the guide menu so
// the reader keeps the full navigation on that page too.
config.themeConfig.sidebar["/changelog"] = config.themeConfig.sidebar["/guide/"];

export default config;
