export type BrowserDetectResult = {
  userAgent: string;
  isFirefox: boolean;
  isChrome: boolean;
  isSafari: boolean;
  isEdge: boolean;
  isOpera: boolean;
  isBrave: boolean;
  isAndroid: boolean;
  isIOS: boolean;
  isWindows: boolean;
  isMac: boolean;
};

const userAgent = typeof navigator !== "undefined" ? navigator.userAgent.toLowerCase() : "";

const isFirefox = userAgent.includes("firefox");
const isEdge = userAgent.includes("edg");
const isOpera = userAgent.includes("opr") || userAgent.includes("opera");
const isBrave = userAgent.includes("brave");
const isChrome = userAgent.includes("chrome") && !isEdge && !isOpera && !isBrave;
const isAndroid = userAgent.includes("android");
const isSafari = userAgent.includes("safari") && !isChrome && !isAndroid;
const isIOS = /iphone|ipad|ipod/.test(userAgent);
const isWindows = userAgent.includes("windows");
const isMac = userAgent.includes("macintosh");

export const browserDetect: BrowserDetectResult = {
  userAgent,
  isFirefox,
  isChrome,
  isSafari,
  isEdge,
  isOpera,
  isBrave,
  isAndroid,
  isIOS,
  isWindows,
  isMac,
};
