import "./rolldown-runtime-BRpiWFbD.js";
// node_modules/.pnpm/posthog-js@1.402.3/node_modules/posthog-js/dist/module.js
var t = "undefined" != typeof window ? window : void 0;
var e = "undefined" != typeof globalThis ? globalThis : t;
"undefined" == typeof self && (e.self = e), "undefined" == typeof File && (e.File = function() {});
var i = null == e ? void 0 : e.navigator;
var r = null == e ? void 0 : e.document;
var s = null == e ? void 0 : e.location;
var n = null == e ? void 0 : e.fetch;
var o = null != e && e.XMLHttpRequest && "withCredentials" in new e.XMLHttpRequest() ? e.XMLHttpRequest : void 0;
var a = null == e ? void 0 : e.AbortController;
var l = null == e ? void 0 : e.CompressionStream;
var u = null == i ? void 0 : i.userAgent;
var h = null != t ? t : {};
function d() {
	return !(!t || !1 === t.navigator.onLine);
}
var v = "1.402.3";
var c = {
	DEBUG: !1,
	LIB_VERSION: v,
	LIB_NAME: "web",
	JS_SDK_VERSION: v
};
function f(t, e, i, r, s, n, o) {
	try {
		var a = t[n](o);
		var l = a.value;
	} catch (t) {
		i(t);
		return;
	}
	a.done ? e(l) : Promise.resolve(l).then(r, s);
}
function p(t) {
	return function() {
		var e = this;
		var i = arguments;
		return new Promise((function(r, s) {
			var n = t.apply(e, i);
			function o(t) {
				f(n, r, s, o, a, "next", t);
			}
			function a(t) {
				f(n, r, s, o, a, "throw", t);
			}
			o(void 0);
		}));
	};
}
function _() {
	return _ = Object.assign ? Object.assign.bind() : function(t) {
		for (var e = 1; arguments.length > e; e++) {
			var i = arguments[e];
			for (var r in i) ({}).hasOwnProperty.call(i, r) && (t[r] = i[r]);
		}
		return t;
	}, _.apply(null, arguments);
}
function g(t, e) {
	if (null == t) return {};
	var i = {};
	for (var r in t) if ({}.hasOwnProperty.call(t, r)) {
		if (-1 !== e.indexOf(r)) continue;
		i[r] = t[r];
	}
	return i;
}
var m = (t) => {
	if ("string" != typeof t) return t;
	try {
		return JSON.parse(t);
	} catch (e) {
		return t;
	}
};
function b(t) {
	return "string" == typeof t || t;
}
function y(t) {
	return "string" == typeof t ? t : void 0;
}
var w;
var E = function(t) {
	return t.AnonymousId = "anonymous_id", t.DistinctId = "distinct_id", t.Props = "props", t.EnablePersonProcessing = "enable_person_processing", t.PersonMode = "person_mode", t.FeatureFlagDetails = "feature_flag_details", t.FeatureFlags = "feature_flags", t.FeatureFlagPayloads = "feature_flag_payloads", t.BootstrapFeatureFlagDetails = "bootstrap_feature_flag_details", t.BootstrapFeatureFlags = "bootstrap_feature_flags", t.BootstrapFeatureFlagPayloads = "bootstrap_feature_flag_payloads", t.OverrideFeatureFlags = "override_feature_flags", t.Queue = "queue", t.AiQueue = "ai_queue", t.LogsQueue = "logs_queue", t.OptedOut = "opted_out", t.SessionId = "session_id", t.SessionStartTimestamp = "session_start_timestamp", t.SessionLastTimestamp = "session_timestamp", t.PersonProperties = "person_properties", t.GroupProperties = "group_properties", t.InstalledAppBuild = "installed_app_build", t.InstalledAppVersion = "installed_app_version", t.SessionReplay = "session_replay", t.SessionReplayEventTriggerActivatedSession = "session_replay_event_trigger_activated_session", t.SurveyLastSeenDate = "survey_last_seen_date", t.SurveysSeen = "surveys_seen", t.Surveys = "surveys", t.RemoteConfig = "remote_config", t.FlagsEndpointWasHit = "flags_endpoint_was_hit", t.DeviceId = "device_id", t;
}({});
var x = function(t) {
	return t.GZipJS = "gzip-js", t.Base64 = "base64", t;
}({});
var S = [
	"$snapshot",
	"$pageview",
	"$pageleave",
	"$set",
	"survey dismissed",
	"survey sent",
	"survey shown",
	"$identify",
	"$groupidentify",
	"$create_alias",
	"$$client_ingestion_warning",
	"$web_experiment_applied",
	"$feature_enrollment_update",
	"$feature_flag_called"
];
var k = ["token"];
var T = "NativeGzipValidationError";
var R = (t) => t.length >= 2 && 31 === t[0] && 139 === t[1];
var P = (t, e) => t === x.GZipJS || e === x.GZipJS || "gzip" === e;
var O = (t) => !(!t || "object" != typeof t) && "NotReadableError" === ("name" in t ? String(t.name) : "");
var I = (t) => {
	var e = /* @__PURE__ */ new Error("Native gzip produced invalid output: " + t);
	throw e.name = T, e;
};
var C = function() {
	var t = p((function* (t, e) {
		18 > t.size && I("too-short");
		var i = new Uint8Array(yield t.slice(0, 10).arrayBuffer());
		R(i) && 8 === i[2] || I("invalid-header");
		var r = new DataView(yield t.slice(t.size - 8).arrayBuffer());
		r.getUint32(0, !0) !== ((t) => {
			for (var e = (() => {
				if (w) return w;
				w = [];
				for (var t = 0; 256 > t; t++) {
					for (var e = t, i = 0; 8 > i; i++) e = 1 & e ? 3988292384 ^ e >>> 1 : e >>> 1;
					w[t] = e >>> 0;
				}
				return w;
			})(), i = 4294967295, r = 0; t.length > r; r++) i = e[255 & (i ^ t[r])] ^ i >>> 8;
			return (4294967295 ^ i) >>> 0;
		})(e) && I("invalid-crc");
		var s = e.length >>> 0;
		r.getUint32(4, !0) !== s && I("invalid-size");
	}));
	return function(e, i) {
		return t.apply(this, arguments);
	};
}();
function M() {
	return M = p((function* (t, e, i) {
		void 0 === e && (e = !0);
		try {
			var r = new TextEncoder().encode(t);
			var s = new CompressionStream("gzip");
			var n = s.writable.getWriter();
			var o = n.write(r).then((() => n.close())).catch(function() {
				var t = p((function* (t) {
					try {
						yield n.abort(t);
					} catch (t) {}
					throw t;
				}));
				return function(e) {
					return t.apply(this, arguments);
				};
			}());
			var a = new Response(s.readable).blob();
			var l = (yield Promise.all([a, o]))[0];
			return yield C(l, r), l;
		} catch (t) {
			if (null != i && i.rethrow) throw t;
			return e && console.error("Failed to gzip compress data", t), null;
		}
	})), M.apply(this, arguments);
}
var A = [
	"amazonbot",
	"amazonproductbot",
	"app.hypefactors.com",
	"applebot",
	"archive.org_bot",
	"awariobot",
	"backlinksextendedbot",
	"baiduspider",
	"bingbot",
	"bingpreview",
	"chrome-lighthouse",
	"dataforseobot",
	"deepscan",
	"duckduckbot",
	"facebookexternal",
	"facebookcatalog",
	"http://yandex.com/bots",
	"hubspot",
	"ia_archiver",
	"leikibot",
	"linkedinbot",
	"meta-externalagent",
	"mj12bot",
	"msnbot",
	"nessus",
	"petalbot",
	"pinterest",
	"prerender",
	"rogerbot",
	"screaming frog",
	"sebot-wa",
	"sitebulb",
	"slackbot",
	"slurp",
	"trendictionbot",
	"turnitin",
	"twitterbot",
	"vercel-screenshot",
	"vercelbot",
	"yahoo! slurp",
	"yandexbot",
	"zoombot",
	"bot.htm",
	"bot.php",
	"(bot;",
	"bot/",
	"crawler",
	"ahrefsbot",
	"ahrefssiteaudit",
	"semrushbot",
	"siteauditbot",
	"splitsignalbot",
	"gptbot",
	"oai-searchbot",
	"chatgpt-user",
	"perplexitybot",
	"better uptime bot",
	"sentryuptimebot",
	"uptimerobot",
	"headlesschrome",
	"cypress",
	"google-hoteladsverifier",
	"adsbot-google",
	"apis-google",
	"duplexweb-google",
	"feedfetcher-google",
	"google favicon",
	"google web preview",
	"google-read-aloud",
	"googlebot",
	"googleother",
	"google-cloudvertexbot",
	"googleweblight",
	"mediapartners-google",
	"storebot-google",
	"google-inspectiontool",
	"bytespider"
];
var F = function(t, e) {
	if (void 0 === e && (e = []), !t) return !1;
	var i = t.toLowerCase();
	return A.concat(e).some(((t) => {
		var e = t.toLowerCase();
		return -1 !== i.indexOf(e);
	}));
};
function D(t, e) {
	return -1 !== t.indexOf(e);
}
var N = function(t) {
	return t.trim();
};
var U = function(t) {
	return t.replace(/^\$/, "");
};
function L(t) {
	var e;
	var i = [];
	return null !== (e = JSON.stringify(t, (function(t, e) {
		if ("bigint" == typeof e) return e.toString();
		if ("function" != typeof e && "symbol" != typeof e) {
			if (e instanceof Error) return {
				name: e.name,
				message: e.message,
				stack: e.stack
			};
			if (e && "object" == typeof e) {
				for (; i.length > 0 && i[i.length - 1] !== this;) i.pop();
				if (i.includes(e)) return "[Circular]";
				i.push(e);
			}
			return e;
		}
	}))) && void 0 !== e ? e : "null";
}
var j = Object.prototype;
var B = j.hasOwnProperty;
var z = j.toString;
var H = Array.isArray || function(t) {
	return "[object Array]" === z.call(t);
};
var q = (t) => "function" == typeof t;
var V = (t) => t === Object(t) && !H(t);
var G = (t) => {
	if (V(t)) {
		for (var e in t) if (B.call(t, e)) return !1;
		return !0;
	}
	return !1;
};
var W = (t) => void 0 === t;
var J = (t) => "[object String]" == z.call(t);
var K = (t) => J(t) && 0 === t.trim().length;
var Y = (t) => null === t;
var Q = (t) => W(t) || Y(t);
var X = (t) => "[object Number]" == z.call(t) && t == t;
var Z = (t) => X(t) && t > 0;
var tt = (t) => "[object Boolean]" === z.call(t);
var et = (t) => t instanceof FormData;
var it = (t) => D(S, t);
var rt = (t) => D(k, t);
function st(t) {
	return null === t || "object" != typeof t;
}
function nt(t, e) {
	return {}.toString.call(t) === "[object " + e + "]";
}
function ot(t) {
	return "undefined" != typeof Event && function(t, e) {
		try {
			return t instanceof e;
		} catch (t) {
			return !1;
		}
	}(t, Event);
}
var at = [
	!0,
	"true",
	1,
	"1",
	"yes"
];
var lt = (t) => D(at, t);
var ut = [
	!1,
	"false",
	0,
	"0",
	"no"
];
function ht(t, e, i, r, s) {
	return e > i && (r.warn("min cannot be greater than max."), e = i), X(t) ? t > i ? (r.warn(" cannot be  greater than max: " + i + ". Using max value instead."), i) : e > t ? (r.warn(" cannot be less than min: " + e + ". Using min value instead."), e) : t : (r.warn(" must be a number. using max or fallback. max: " + i + ", fallback: " + s), ht(s || i, e, i, r));
}
var dt = class {
	constructor(t) {
		this.tt = {}, this.et = t.et, this.rt = ht(t.bucketSize, 0, 100, t.it), this.nt = ht(t.refillRate, 0, this.rt, t.it), this.st = ht(t.refillInterval, 0, 864e5, t.it);
	}
	ot(t, e) {
		var i = Math.floor((e - t.lastAccess) / this.st);
		i > 0 && (t.tokens = Math.min(t.tokens + i * this.nt, this.rt), t.lastAccess = t.lastAccess + i * this.st);
	}
	consumeRateLimit(t) {
		var e;
		var i = Date.now();
		var r = String(t);
		var s = this.tt[r];
		return s ? this.ot(s, i) : this.tt[r] = s = {
			tokens: this.rt,
			lastAccess: i
		}, 0 === s.tokens || (s.tokens--, 0 === s.tokens && (null == (e = this.et) || e.call(this, t)), 0 === s.tokens);
	}
	stop() {
		this.tt = {};
	}
};
var vt = "Mobile";
var ct = "iOS";
var ft = "Android";
var pt = "Tablet";
var _t = ft + " " + pt;
var gt = "iPad";
var mt = "Apple";
var bt = mt + " Watch";
var yt = "Safari";
var wt = "BlackBerry";
var Et = "Samsung";
var xt = Et + "Browser";
var St = Et + " Internet";
var kt = "Chrome";
var Tt = kt + " OS";
var $t = kt + " " + ct;
var Rt = "Internet Explorer";
var Pt = Rt + " " + vt;
var Ot = "Opera";
var It = Ot + " Mini";
var Ct = "Edge";
var Mt = "Microsoft " + Ct;
var At = "Firefox";
var Ft = At + " " + ct;
var Dt = "Nintendo";
var Nt = "PlayStation";
var Ut = "Xbox";
var Lt = ft + " " + vt;
var jt = vt + " " + yt;
var Bt = "Windows";
var zt = Bt + " Phone";
var Ht = "Nokia";
var qt = "Ouya";
var Vt = "Generic";
var Gt = Vt + " " + vt.toLowerCase();
var Wt = Vt + " " + pt.toLowerCase();
var Jt = "Konqueror";
var Kt = "Oculus Browser";
var Yt = "Vivaldi";
var Qt = "Yandex";
var Xt = "Whale";
var Zt = "DuckDuckGo";
var te = "Pale Moon";
var ee = "Waterfox";
var ie = "Brave";
var re = "Google Search App";
var se = "(\\d+(\\.\\d+)?)";
var ne = new RegExp("Version/" + se);
var oe = new RegExp(Ut, "i");
var ae = new RegExp(Nt + " \\w+", "i");
var le = new RegExp(Dt + " \\w+", "i");
var ue = new RegExp(wt + "|PlayBook|BB10", "i");
var he = {
	"NT3.51": "NT 3.11",
	"NT4.0": "NT 4.0",
	"5.0": "2000",
	5.1: "XP",
	5.2: "XP",
	"6.0": "Vista",
	6.1: "7",
	6.2: "8",
	6.3: "8.1",
	6.4: "10",
	"10.0": "10"
};
var de = function(t, e, i, r) {
	e = e || "";
	return function(t) {
		return null != t && t.brave ? ie : null;
	}(i) || (null != r && r.detectGoogleSearchApp && D(t, "GSA/") ? re : D(t, " OPR/") && D(t, "Mini") ? It : D(t, " OPR/") ? Ot : ue.test(t) ? wt : D(t, "IE" + vt) || D(t, "WPDesktop") ? Pt : D(t, "OculusBrowser") ? Kt : D(t, xt) ? St : D(t, Ct) || D(t, "Edg/") ? Mt : D(t, Yt + "/") ? Yt : D(t, "YaBrowser/") ? Qt : D(t, Xt + "/") ? Xt : D(t, Zt + "/") || D(t, "Ddg/") ? Zt : D(t, "FBIOS") ? "Facebook " + vt : D(t, "UCWEB") || D(t, "UCBrowser") ? "UC Browser" : D(t, "CriOS") ? $t : D(t, "CrMo") || D(t, kt) ? kt : D(t, ft) && D(t, yt) ? Lt : D(t, "FxiOS") ? Ft : D(t.toLowerCase(), Jt.toLowerCase()) ? Jt : D(t, ie + "/") ? ie : ((t, e) => e && D(e, mt) || function(t) {
		return D(t, yt) && !D(t, kt) && !D(t, ft);
	}(t))(t, e) ? D(t, vt) ? jt : yt : D(t, "PaleMoon/") ? te : D(t, ee + "/") ? ee : D(t, At) ? At : D(t, "MSIE") || D(t, "Trident/") ? Rt : D(t, "Gecko") ? At : "");
};
var ve = {
	[Pt]: [new RegExp("rv:" + se)],
	[Mt]: [new RegExp(Ct + "?\\/" + se)],
	[kt]: [new RegExp("(" + kt + "|CrMo)\\/" + se)],
	[$t]: [new RegExp("CriOS\\/" + se)],
	"UC Browser": [new RegExp("(UCBrowser|UCWEB)\\/" + se)],
	[yt]: [ne],
	[jt]: [ne],
	[Ot]: [new RegExp("(Opera|OPR)\\/" + se)],
	[At]: [new RegExp(At + "\\/" + se)],
	[Ft]: [new RegExp("FxiOS\\/" + se)],
	[Jt]: [new RegExp("Konqueror[:/]?" + se, "i")],
	[wt]: [new RegExp(wt + " " + se), ne],
	[Lt]: [new RegExp("android\\s" + se, "i")],
	[St]: [new RegExp(xt + "\\/" + se)],
	[Kt]: [new RegExp("OculusBrowser\\/" + se)],
	[Yt]: [new RegExp(Yt + "\\/" + se)],
	[Qt]: [new RegExp("YaBrowser\\/" + se)],
	[Xt]: [new RegExp(Xt + "\\/" + se)],
	[ie]: [new RegExp(ie + "\\/" + se)],
	[Zt]: [new RegExp("(DuckDuckGo|Ddg)\\/" + se)],
	[te]: [new RegExp("PaleMoon\\/" + se)],
	[ee]: [new RegExp(ee + "\\/" + se)],
	[re]: [new RegExp("GSA\\/" + se)],
	[Rt]: [new RegExp("(rv:|MSIE )" + se)],
	Mozilla: [new RegExp("rv:" + se)]
};
var ce = function(t, e, i, r) {
	var n = ve[de(t, e, i, r)];
	if (W(n)) return null;
	for (var o = 0; n.length > o; o++) {
		var a = t.match(n[o]);
		if (a) return parseFloat(a[a.length - 2]);
	}
	return null;
};
var fe = [
	[new RegExp(Ut + "; " + Ut + " (.*?)[);]", "i"), (t) => [Ut, t && t[1] || ""]],
	[new RegExp(Dt, "i"), [Dt, ""]],
	[new RegExp(Nt, "i"), [Nt, ""]],
	[ue, [wt, ""]],
	[new RegExp(Bt, "i"), (t, e) => {
		if (/Phone/.test(e) || /WPDesktop/.test(e)) return [zt, ""];
		if (new RegExp(vt).test(e) && !/IEMobile\b/.test(e)) return [Bt + " " + vt, ""];
		var i = /Windows NT ([0-9.]+)/i.exec(e);
		if (i && i[1]) {
			var r = he[i[1]] || "";
			return /arm/i.test(e) && (r = "RT"), [Bt, r];
		}
		return [Bt, ""];
	}],
	[/((iPhone|iPad|iPod).*?OS (\d+)_(\d+)_?(\d+)?|iPhone)/, (t) => t && t[3] ? [ct, [
		t[3],
		t[4],
		t[5] || "0"
	].join(".")] : [ct, ""]],
	[/(watch.*\/(\d+\.\d+\.\d+)|watch os,(\d+\.\d+),)/i, (t) => {
		var e = "";
		return t && t.length >= 3 && (e = W(t[2]) ? t[3] : t[2]), ["watchOS", e];
	}],
	[new RegExp("(" + ft + " (\\d+)\\.(\\d+)\\.?(\\d+)?|" + ft + ")", "i"), (t) => t && t[2] ? [ft, [
		t[2],
		t[3],
		t[4] || "0"
	].join(".")] : [ft, ""]],
	[/Mac OS X (\d+)[_.](\d+)[_.]?(\d+)?/i, (t) => {
		var e = ["Mac OS X", ""];
		return t && t[1] && (e[1] = [
			t[1],
			t[2],
			t[3] || "0"
		].join(".")), e;
	}],
	[/Mac/i, ["Mac OS X", ""]],
	[/CrOS/, [Tt, ""]],
	[/Linux|debian/i, ["Linux", ""]]
];
var pe = function(t) {
	return le.test(t) ? Dt : ae.test(t) ? Nt : oe.test(t) ? Ut : new RegExp(qt, "i").test(t) ? qt : new RegExp("(" + zt + "|WPDesktop)", "i").test(t) ? zt : /iPad/.test(t) ? gt : /iPod/.test(t) ? "iPod Touch" : /iPhone/.test(t) ? "iPhone" : /(watch)(?: ?os[,/]|\d,\d\/)[\d.]+/i.test(t) ? bt : ue.test(t) ? wt : /(kobo)\s(ereader|touch)/i.test(t) ? "Kobo" : new RegExp(Ht, "i").test(t) ? Ht : /(kf[a-z]{2}wi|aeo[c-r]{2})( bui|\))/i.test(t) || /(kf[a-z]+)( bui|\)).+silk\//i.test(t) ? "Kindle Fire" : /(Android|ZTE)/i.test(t) ? new RegExp(vt).test(t) && !/(9138B|TB782B|Nexus [97]|pixel c|HUAWEISHT|BTV|noble nook|smart ultra 6)/i.test(t) || /pixel[\daxl ]{1,6}/i.test(t) && !/pixel c/i.test(t) || /(huaweimed-al00|tah-|APA|SM-G92|i980|zte|U304AA)/i.test(t) || /lmy47v/i.test(t) && !/QTAQZ3/i.test(t) ? ft : _t : new RegExp("(pda|" + vt + ")", "i").test(t) ? Gt : new RegExp(pt, "i").test(t) && !new RegExp(pt + " pc", "i").test(t) ? Wt : "";
};
var _e = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function ge(t, e) {
	return "string" == typeof (i = t) && _e.test(i) ? t : e();
	var i;
}
function me(t) {
	return t ? t.split("#")[0] : t;
}
function be(t, e) {
	var i = setTimeout(t, e);
	return null != i && i.unref && i?.unref(), i;
}
var ye = (t) => t instanceof Error;
var we = {
	trace: {
		text: "TRACE",
		number: 1
	},
	debug: {
		text: "DEBUG",
		number: 5
	},
	info: {
		text: "INFO",
		number: 9
	},
	warn: {
		text: "WARN",
		number: 13
	},
	error: {
		text: "ERROR",
		number: 17
	},
	fatal: {
		text: "FATAL",
		number: 21
	}
};
var Ee = we.info;
function xe(t) {
	if (tt(t)) return { boolValue: t };
	if ("number" == typeof t) return Number.isFinite(t) ? Number.isInteger(t) ? { intValue: t } : { doubleValue: t } : { stringValue: String(t) };
	if ("string" == typeof t) return { stringValue: t };
	if (H(t)) return { arrayValue: { values: t.map(((t) => xe(t))) } };
	try {
		return { stringValue: JSON.stringify(t) };
	} catch (e) {
		return { stringValue: String(t) };
	}
}
function Se(t) {
	var e = [];
	for (var i in t) {
		var r = t[i];
		Y(r) || W(r) || e.push({
			key: i,
			value: xe(r)
		});
	}
	return e;
}
function ke(t, e) {
	var i = we[t.level || "info"] || Ee;
	var r = i.text;
	var s = i.number;
	var n = String(Date.now()) + "000000";
	var o = {};
	e.distinctId && (o.posthogDistinctId = e.distinctId), e.sessionId && (o.sessionId = e.sessionId), e.windowId && (o["window.id"] = e.windowId), Q(e.sessionStartTimestamp) || (o.sessionStartTimestamp = String(e.sessionStartTimestamp)), Q(e.lastActivityTimestamp) || (o.lastActivityTimestamp = String(e.lastActivityTimestamp)), e.currentUrl && (o["url.full"] = e.currentUrl), e.screenName && (o["screen.name"] = e.screenName), e.appState && (o["app.state"] = e.appState), e.activeFeatureFlags && e.activeFeatureFlags.length > 0 && (o.feature_flags = e.activeFeatureFlags);
	var a = _({}, o, t.attributes || {});
	var l = {
		timeUnixNano: n,
		observedTimeUnixNano: n,
		severityNumber: s,
		severityText: r,
		body: { stringValue: t.body },
		attributes: Se(a)
	};
	return t.trace_id && (l.traceId = t.trace_id), t.span_id && (l.spanId = t.span_id), W(t.trace_flags) || (l.flags = t.trace_flags), l;
}
function Te(t, e, i) {
	return _({}, t.resourceAttributes, { "service.name": t.serviceName || "unknown_service" }, t.environment && { "deployment.environment": t.environment }, t.serviceVersion && { "service.version": t.serviceVersion }, {
		"telemetry.sdk.name": e,
		"telemetry.sdk.version": i
	});
}
function $e(t, e, i, r) {
	return { resourceLogs: [{
		resource: { attributes: Se(e) },
		scopeLogs: [{
			scope: {
				name: i,
				version: r
			},
			logRecords: t
		}]
	}] };
}
var Re = class {
	constructor(t, e, i, r, s, n, o) {
		var a;
		void 0 === n && (n = () => Promise.resolve()), this._instance = t, this.Se = e, this.it = i, this.ut = r, this.ht = s, this.dt = n, this.ct = o, this.vt = null, this.ft = 0, this.yt = 0, this.bt = 0, this._t = 0, this.wt = !1, this.xt = e.maxBufferSize, this.kt = Math.max(null !== (a = e.maxQueueSize) && void 0 !== a ? a : e.maxBufferSize, e.maxBufferSize), this.St = e.flushIntervalMs, this.Ct = e.maxBatchRecordsPerPost, this.It = e.rateCapWindowMs, this.Tt = e.maxLogsPerInterval;
	}
	reset() {
		this.Mt(), this.vt = null, this.bt = 0, this._t = 0, this.wt = !1, this.ft = 0, this.yt = 0, this.Ct = this.Se.maxBatchRecordsPerPost;
	}
	onReconnect() {
		this.yt = 0, this.Et();
	}
	captureLog(t) {
		if (!this._instance.isDisabled && !this._instance.optedOut && null != t && t.body) {
			var e = this.Rt(t);
			if (null !== e) if (e.body) {
				if (this.Pt()) {
					var i = { record: ke(e, this.ut()) };
					this.ht((() => this.Ot(i)));
				}
			} else this.it.info("Log was rejected in beforeSend function");
		}
	}
	Rt(t) {
		var e = this.Se.beforeSend;
		if (!e) return t;
		var i = H(e) ? e : [e];
		var r = t;
		for (var s of i) try {
			var n = s(r);
			if (!n) return this.it.info("Log was rejected in beforeSend function"), null;
			r = n;
		} catch (t) {
			return this.it.error("Error in beforeSend function for log:", t), null;
		}
		return r;
	}
	Pt() {
		if (void 0 === this.Tt) return !0;
		var t = Date.now();
		var e = t - this.bt;
		return this.It > e && e >= 0 || (this.bt = t, this._t = 0, this.wt = !1), this.Tt > this._t ? (this._t++, !0) : (this.wt || (this.it.warn("captureLog dropping logs: exceeded " + this.Tt + " logs per " + this.It + "ms"), this.wt = !0), !1);
	}
	flush() {
		var t = this;
		return p((function* () {
			if (!t._instance.isDisabled) return t.vt || (t.vt = t.Ft().finally((() => {
				t.vt = null;
			}))), t.vt;
		}))();
	}
	Ft() {
		var t = this;
		return p((function* () {
			var e;
			t.Mt();
			var i = null !== (e = t._instance.getPersistedProperty(E.LogsQueue)) && void 0 !== e ? e : [];
			if (0 !== i.length) for (var r = i.length, s = 0; i.length > 0 && r > s;) {
				var n;
				var o;
				t.ft = 0;
				var a = Math.min(i.length, t.Ct);
				var l = i.slice(0, a);
				var u = $e(l.map(((t) => t.record)), t.Lt(), null !== (n = t.ct) && void 0 !== n ? n : t._instance.getLibraryId(), t._instance.getLibraryVersion());
				var h = yield t._instance.At(u);
				if ("too-large" === h.kind && l.length > 1) t.Ct = Math.max(1, Math.floor(l.length / 2)), t.it.warn("Received 413 when sending logs batch of size " + l.length + ", reducing batch size to " + t.Ct);
				else {
					if ("retry-later" === h.kind) throw h.error;
					if ("too-large" === h.kind ? t.it.warn("Dropping a single log record after 413 with batch size 1 — the record is larger than the server cap and cannot be split further.") : "ok" === h.kind && t.Se.maxBatchRecordsPerPost > t.Ct && (t.Ct = Math.min(t.Se.maxBatchRecordsPerPost, t.Ct + 1)), yield t.$t(l.length), i = null !== (o = t._instance.getPersistedProperty(E.LogsQueue)) && void 0 !== o ? o : [], s += l.length, "fatal" === h.kind) throw h.error;
				}
			}
		}))();
	}
	$t(t) {
		var e = this;
		return p((function* () {
			var i;
			var r = Math.max(0, t - e.ft);
			var s = null !== (i = e._instance.getPersistedProperty(E.LogsQueue)) && void 0 !== i ? i : [];
			e._instance.setPersistedProperty(E.LogsQueue, s.slice(r)), yield e.dt();
		}))();
	}
	Lt() {
		return Te(this.Se, this._instance.getLibraryId(), this._instance.getLibraryVersion());
	}
	Ot(t) {
		var e;
		if (!this._instance.optedOut) {
			var i = null !== (e = this._instance.getPersistedProperty(E.LogsQueue)) && void 0 !== e ? e : [];
			this.kt > i.length || (i.shift(), this.ft++, this.it.info("Logs queue is full, dropping oldest record.")), i.push(t), this._instance.setPersistedProperty(E.LogsQueue, i), this.xt > i.length ? this.Nt() : this.Et();
		}
	}
	Nt(t) {
		void 0 === t && (t = this.St), this.Dt || (this.Dt = be((() => {
			this.Dt = void 0, this.Et();
		}), t));
	}
	qt() {
		var t = Math.min(Math.max(0, this.yt - 1), 6);
		return this.St * Math.pow(2, t);
	}
	jt() {
		var t = this._instance.getPersistedProperty(E.LogsQueue);
		return !!t && t.length > 0;
	}
	shutdown(t) {
		var e = this;
		return p((function* () {
			e.Mt();
			var i = e.flush().catch((() => {}));
			void 0 !== t ? yield Promise.race([i, new Promise(((e) => be(e, t)))]) : yield i;
		}))();
	}
	flushWithTimeout(t) {
		var e = this;
		return p((function* () {
			var i = !1;
			var r = e.flush();
			var s = new Promise(((e) => be((() => {
				i = !0, e();
			}), t)));
			try {
				yield Promise.race([r, s]);
			} finally {
				i && r.catch((() => {}));
			}
		}))();
	}
	Et() {
		this.flush().then((() => {
			this.yt = 0;
		}), ((t) => {
			this.yt++, this.it.error("PostHog logs flush failed:", t);
		})).finally((() => {
			!this._instance.isDisabled && this.jt() && this.Nt(this.qt());
		}));
	}
	Mt() {
		this.Dt && (clearTimeout(this.Dt), this.Dt = void 0);
	}
};
var Pe = [
	0,
	5,
	10,
	25,
	50,
	75,
	100,
	250,
	500,
	750,
	1e3,
	2500,
	5e3,
	7500,
	1e4
];
function Oe(t) {
	return String(t) + "000000";
}
function Ie(t, e, i, r) {
	var s = "";
	return r && (s = Object.keys(r).sort().map(((t) => JSON.stringify(t) + ":" + JSON.stringify(r[t]))).join(",")), t + "\0" + e + "\0" + (null != i ? i : "") + "\0" + s;
}
var Ce = class {
	constructor(t, e, i) {
		this._instance = t, this.Se = e, this.it = i, this.Ht = /* @__PURE__ */ new Map(), this.vt = null, this.Bt = !1, this.Ut = /* @__PURE__ */ new Map(), this.zt = /* @__PURE__ */ new Set(), this.Vt = 0;
	}
	count(t, e, i) {
		void 0 === e && (e = 1), this.Wt({
			name: t,
			type: "count",
			value: e,
			unit: null == i ? void 0 : i.unit,
			attributes: null == i ? void 0 : i.attributes
		});
	}
	gauge(t, e, i) {
		this.Wt({
			name: t,
			type: "gauge",
			value: e,
			unit: null == i ? void 0 : i.unit,
			attributes: null == i ? void 0 : i.attributes
		});
	}
	histogram(t, e, i) {
		this.Wt({
			name: t,
			type: "histogram",
			value: e,
			unit: null == i ? void 0 : i.unit,
			attributes: null == i ? void 0 : i.attributes
		});
	}
	flush() {
		var t = this;
		var e = this.vt;
		var r = function() {
			var i = p((function* () {
				e && (yield e.catch((() => {}))), yield t.Zt();
			}));
			return function() {
				return i.apply(this, arguments);
			};
		}()().finally((() => {
			this.vt === r && (this.vt = null);
		}));
		return this.vt = r, r;
	}
	drainWindow() {
		if (0 === this.Ht.size) return null;
		var t = this.Ht;
		return this.Ht = /* @__PURE__ */ new Map(), this.Bt = !1, this.Ut = /* @__PURE__ */ new Map(), this.zt = /* @__PURE__ */ new Set(), this.Gt(t);
	}
	reset() {
		this.Vt++, this.Mt(), this.Ht = /* @__PURE__ */ new Map(), this.vt = null, this.Bt = !1, this.Ut = /* @__PURE__ */ new Map(), this.zt = /* @__PURE__ */ new Set();
	}
	Wt(t) {
		if (!this._instance.isDisabled && !this._instance.optedOut) {
			var e = this.Rt(t);
			if (null !== e) if (e.name && "string" == typeof e.name) if ("number" == typeof e.value && Number.isFinite(e.value)) if ("count" === e.type && 0 > e.value) this.it.warn("Dropping count '" + e.name + "': counters are monotonic, value must be >= 0");
			else {
				var i;
				var r;
				try {
					i = e.attributes ? _({}, e.attributes) : void 0, r = Ie(e.type, e.name, e.unit, i);
				} catch (t) {
					this.it.warn("Dropping metric '" + e.name + "': attributes could not be serialized", t);
					return;
				}
				var s = this.Ht.get(r);
				if (!s) {
					if (!this.Qt()) return;
					s = {
						name: e.name,
						type: e.type,
						unit: e.unit,
						attributes: i,
						windowStartMs: Date.now()
					}, this.Ht.set(r, s);
				}
				var n = this.Ut.get(e.name);
				void 0 === n ? this.Ut.set(e.name, e.type) : n === e.type || this.zt.has(e.name) || (this.zt.add(e.name), this.it.warn("Metric name '" + e.name + "' is already used as a " + n + "; recording it as a " + e.type + " too will blend both series in charts. Use a distinct name.")), this.Jt(s, e.value), this.Nt();
			}
			else this.it.warn("Dropping metric '" + e.name + "': value must be a finite number");
			else this.it.warn("Dropping metric with empty name");
		}
	}
	Qt() {
		return this.Se.maxSeriesPerFlush > this.Ht.size || (this.Bt || (this.Bt = !0, this.it.warn("Metric series cap reached (" + this.Se.maxSeriesPerFlush + " per flush window); dropping new series until the next flush. Reduce attribute cardinality.")), !1);
	}
	Jt(t, e) {
		var i;
		switch (t.type) {
			case "count":
				t.total = (null !== (i = t.total) && void 0 !== i ? i : 0) + e;
				break;
			case "gauge":
				t.last = e;
				break;
			case "histogram":
				t.hist || (t.hist = {
					count: 0,
					sum: 0,
					min: e,
					max: e,
					bucketCounts: new Array(Pe.length + 1).fill(0)
				});
				var r = t.hist;
				r.count += 1, r.sum += e, r.min = Math.min(r.min, e), r.max = Math.max(r.max, e), r.bucketCounts[function(t, e) {
					for (var i = 0; e.length > i; i++) if (e[i] >= t) return i;
					return e.length;
				}(e, Pe)] += 1;
		}
	}
	Rt(t) {
		var e = this.Se.beforeSend;
		if (!e) return t;
		var i = H(e) ? e : [e];
		var r = t;
		for (var s of i) try {
			var n = s(r);
			if (!n) return this.it.info("Metric was rejected in beforeSend function"), null;
			r = n;
		} catch (t) {
			return this.it.error("Error in beforeSend function for metric:", t), null;
		}
		return r;
	}
	Nt() {
		this.Dt || (this.Dt = be((() => {
			this.Dt = void 0, this.flush().catch(((t) => {
				this.it.error("Metrics flush failed:", t);
			}));
		}), this.Se.flushIntervalMs));
	}
	Mt() {
		this.Dt && (clearTimeout(this.Dt), this.Dt = void 0);
	}
	Zt() {
		var t = this;
		return p((function* () {
			if (0 !== t.Ht.size) {
				var e = t.Ht;
				t.Ht = /* @__PURE__ */ new Map(), t.Bt = !1, t.Ut = /* @__PURE__ */ new Map(), t.zt = /* @__PURE__ */ new Set();
				var i = t.Vt;
				var r = yield t._instance.Kt(t.Gt(e));
				if (i === t.Vt) switch (r.kind) {
					case "ok": return;
					case "retry-later":
						t.Yt(e), t.Nt();
						return;
					case "too-large":
						t.it.warn("Metrics batch exceeded the server size limit and was dropped");
						return;
					case "fatal":
						t.it.error("Failed to send metrics batch:", r.error);
						return;
				}
			}
		}))();
	}
	Gt(t) {
		return function(t, e, i, r) {
			return { resourceMetrics: [{
				resource: { attributes: Se(e) },
				scopeMetrics: [{
					scope: {
						name: i,
						version: r
					},
					metrics: t
				}]
			}] };
		}(this.Xt(t), (e = this.Se, i = this._instance.getLibraryId(), r = this._instance.getLibraryVersion(), _({}, e.resourceAttributes, { "service.name": e.serviceName || "unknown_service" }, e.environment && { "deployment.environment": e.environment }, e.serviceVersion && { "service.version": e.serviceVersion }, {
			"telemetry.sdk.name": i,
			"telemetry.sdk.version": r
		})), this._instance.getLibraryId(), this._instance.getLibraryVersion());
		var e, i, r;
	}
	Xt(t) {
		var e = Oe(Date.now());
		var i = /* @__PURE__ */ new Map();
		for (var r of t.values()) {
			var s;
			var n = Ie(r.type, r.name, r.unit, void 0);
			var o = i.get(n);
			o || (o = _({ name: r.name }, r.unit && { unit: r.unit }), "count" === r.type ? o.sum = {
				aggregationTemporality: 1,
				isMonotonic: !0,
				dataPoints: []
			} : "gauge" === r.type ? o.gauge = { dataPoints: [] } : o.histogram = {
				aggregationTemporality: 1,
				dataPoints: []
			}, i.set(n, o));
			var a = Se(null !== (s = r.attributes) && void 0 !== s ? s : {});
			var l = Oe(r.windowStartMs);
			if ("count" === r.type) {
				var u;
				var h = {
					attributes: a,
					startTimeUnixNano: l,
					timeUnixNano: e,
					asDouble: null !== (u = r.total) && void 0 !== u ? u : 0
				};
				o.sum.dataPoints.push(h);
			} else if ("gauge" === r.type) {
				var d;
				var v = {
					attributes: a,
					timeUnixNano: e,
					asDouble: null !== (d = r.last) && void 0 !== d ? d : 0
				};
				o.gauge.dataPoints.push(v);
			} else r.hist && o.histogram.dataPoints.push({
				attributes: a,
				startTimeUnixNano: l,
				timeUnixNano: e,
				count: r.hist.count,
				sum: r.hist.sum,
				min: r.hist.min,
				max: r.hist.max,
				bucketCounts: r.hist.bucketCounts,
				explicitBounds: Pe
			});
		}
		return Array.from(i.values());
	}
	Yt(t) {
		var e;
		var i;
		for (var r of t) {
			var s = r[0];
			var n = r[1];
			var o = this.Ht.get(s);
			if (o) switch (o.windowStartMs = Math.min(o.windowStartMs, n.windowStartMs), o.type) {
				case "count":
					o.total = (null !== (e = o.total) && void 0 !== e ? e : 0) + (null !== (i = n.total) && void 0 !== i ? i : 0);
					break;
				case "gauge": break;
				case "histogram": if (n.hist) if (o.hist) {
					o.hist.count += n.hist.count, o.hist.sum += n.hist.sum, o.hist.min = Math.min(o.hist.min, n.hist.min), o.hist.max = Math.max(o.hist.max, n.hist.max);
					for (var a = 0; o.hist.bucketCounts.length > a; a++) o.hist.bucketCounts[a] += n.hist.bucketCounts[a];
				} else o.hist = n.hist;
			}
			else this.Qt() && this.Ht.set(s, n);
		}
	}
};
var Me;
var Ae;
var Fe;
function De(t) {
	var e = globalThis._posthogChunkIds;
	if (e) {
		var i = Object.keys(e);
		return Fe && i.length === Ae || (Ae = i.length, Fe = i.reduce(((i, r) => {
			Me || (Me = {});
			var s = Me[r];
			if (s) i[s[0]] = s[1];
			else for (var n = t(r), o = n.length - 1; o >= 0; o--) {
				var a = n[o];
				var l = null == a ? void 0 : a.filename;
				var u = e[r];
				if (l && u) {
					i[l] = u, Me[r] = [l, u];
					break;
				}
			}
			return i;
		}), {})), Fe;
	}
}
var Ne = class {
	constructor(t, e, i) {
		void 0 === i && (i = []), this.coercers = t, this.stackParser = e, this.modifiers = i;
	}
	buildFromUnknown(t, e) {
		void 0 === e && (e = {});
		var i = e && e.mechanism || {
			handled: !0,
			type: "generic"
		};
		var r = this.buildCoercingContext(i, e, 0).apply(t);
		var s = this.buildParsingContext(e);
		var n = this.parseStacktrace(r, s);
		return {
			$exception_list: this.convertToExceptionList(n, i),
			$exception_level: "error"
		};
	}
	modifyFrames(t) {
		var e = this;
		return p((function* () {
			for (var i of t) i.stacktrace && i.stacktrace.frames && H(i.stacktrace.frames) && (i.stacktrace.frames = yield e.applyModifiers(i.stacktrace.frames));
			return t;
		}))();
	}
	coerceFallback(t) {
		var e;
		return {
			type: "Error",
			value: "Unknown error",
			stack: null == (e = t.syntheticException) ? void 0 : e.stack,
			synthetic: !0
		};
	}
	parseStacktrace(t, e) {
		var i;
		var r;
		return null != t.cause && (i = this.parseStacktrace(t.cause, e)), "" != t.stack && null != t.stack && (r = this.applyChunkIds(this.stackParser(t.stack, t.synthetic ? e.skipFirstLines : 0), e.chunkIdMap)), _({}, t, {
			cause: i,
			stack: r
		});
	}
	applyChunkIds(t, e) {
		return t.map(((t) => (t.filename && e && (t.chunk_id = e[t.filename]), t)));
	}
	applyCoercers(t, e) {
		for (var i of this.coercers) if (i.match(t)) return i.coerce(t, e);
		return this.coerceFallback(e);
	}
	applyModifiers(t) {
		var e = this;
		return p((function* () {
			var i = t;
			for (var r of e.modifiers) i = yield r(i);
			return i;
		}))();
	}
	convertToExceptionList(t, e) {
		var i;
		var r;
		var s;
		var n = {
			type: t.type,
			value: t.value,
			mechanism: {
				type: null !== (i = e.type) && void 0 !== i ? i : "generic",
				handled: null === (r = e.handled) || void 0 === r || r,
				synthetic: null !== (s = t.synthetic) && void 0 !== s && s
			}
		};
		t.stack && (n.stacktrace = {
			type: "raw",
			frames: t.stack
		});
		var o = [n];
		return null != t.cause && o.push(...this.convertToExceptionList(t.cause, _({}, e, { handled: !0 }))), o;
	}
	buildParsingContext(t) {
		var e;
		return {
			chunkIdMap: De(this.stackParser),
			skipFirstLines: null !== (e = t.skipFirstLines) && void 0 !== e ? e : 1
		};
	}
	buildCoercingContext(t, e, i) {
		void 0 === i && (i = 0);
		var r = (i, r) => {
			if (4 >= r) {
				var s = this.buildCoercingContext(t, e, r);
				return this.applyCoercers(i, s);
			}
		};
		return _({}, e, {
			syntheticException: 0 == i ? e.syntheticException : void 0,
			mechanism: t,
			apply: (t) => r(t, i),
			next: (t) => r(t, i + 1)
		});
	}
};
var Ue = "?";
function Le(t, e, i, r, s) {
	var n = {
		platform: t,
		filename: e,
		function: "<anonymous>" === i ? Ue : i,
		in_app: !0
	};
	return W(r) || (n.lineno = r), W(s) || (n.colno = s), n;
}
var je = (t, e) => {
	var i = -1 !== t.indexOf("safari-extension");
	var r = -1 !== t.indexOf("safari-web-extension");
	return i || r ? [-1 !== t.indexOf("@") ? t.split("@")[0] : Ue, i ? "safari-extension:" + e : "safari-web-extension:" + e] : [t, e];
};
var Be = /^\s*at (\S+?)(?::(\d+))(?::(\d+))\s*$/i;
var ze = /^\s*at (?:(.+?\)(?: \[.+\])?|.*?) ?\((?:address at )?)?(?:async )?((?:<anonymous>|[-a-z]+:|.*bundle|\/)?.*?)(?::(\d+))?(?::(\d+))?\)?\s*$/i;
var He = /\((\S*)(?::(\d+))(?::(\d+))\)/;
var qe = (t, e) => {
	var i = Be.exec(t);
	if (i) return Le(e, i[1], Ue, +i[2], +i[3]);
	var r = ze.exec(t);
	if (r) {
		if (r[2] && 0 === r[2].indexOf("eval")) {
			var s = He.exec(r[2]);
			s && (r[2] = s[1], r[3] = s[2], r[4] = s[3]);
		}
		var n = je(r[1] || Ue, r[2]);
		return Le(e, n[1], n[0], r[3] ? +r[3] : void 0, r[4] ? +r[4] : void 0);
	}
};
var Ve = /^\s*(.*?)(?:\((.*?)\))?(?:^|@)?((?:[-a-z]+)?:\/.*?|\[native code\]|[^@]*(?:bundle|\d+\.js)|\/[\w\-. /=]+)(?::(\d+))?(?::(\d+))?\s*$/i;
var Ge = /(\S+) line (\d+)(?: > eval line \d+)* > eval/i;
var We = (t, e) => {
	var i = Ve.exec(t);
	if (i) {
		if (i[3] && i[3].indexOf(" > eval") > -1) {
			var r = Ge.exec(i[3]);
			r && (i[1] = i[1] || "eval", i[3] = r[1], i[4] = r[2], i[5] = "");
		}
		var s = i[3];
		var n = i[1] || Ue;
		var o = je(n, s);
		return Le(e, s = o[1], n = o[0], i[4] ? +i[4] : void 0, i[5] ? +i[5] : void 0);
	}
};
var Je = /\(error: (.*)\)/;
var Ke = class {
	match(t) {
		return this.isDOMException(t) || this.isDOMError(t);
	}
	coerce(t, e) {
		var i = J(t.stack);
		return {
			type: this.getType(t),
			value: this.getValue(t),
			stack: i ? t.stack : void 0,
			cause: t.cause ? e.next(t.cause) : void 0,
			synthetic: !1
		};
	}
	getType(t) {
		return this.isDOMError(t) ? "DOMError" : "DOMException";
	}
	getValue(t) {
		var e = t.name || (this.isDOMError(t) ? "DOMError" : "DOMException");
		return t.message ? e + ": " + t.message : e;
	}
	isDOMException(t) {
		return nt(t, "DOMException");
	}
	isDOMError(t) {
		return nt(t, "DOMError");
	}
};
var Ye = class {
	match(t) {
		return ((t) => t instanceof Error)(t);
	}
	coerce(t, e) {
		return {
			type: this.getType(t),
			value: this.getMessage(t, e),
			stack: this.getStack(t),
			cause: t.cause ? e.next(t.cause) : void 0,
			synthetic: !1
		};
	}
	getType(t) {
		return t.name || t.constructor.name;
	}
	getMessage(t, e) {
		var i = t.message;
		return String(i.error && "string" == typeof i.error.message ? i.error.message : i);
	}
	getStack(t) {
		return t.stacktrace || t.stack || void 0;
	}
};
var Qe = class {
	constructor() {}
	match(t) {
		return nt(t, "ErrorEvent") && null != t.error;
	}
	coerce(t, e) {
		var i;
		return e.apply(t.error) || {
			type: "ErrorEvent",
			value: t.message,
			stack: null == (i = e.syntheticException) ? void 0 : i.stack,
			synthetic: !0
		};
	}
};
var Xe = /^(?:[Uu]ncaught (?:exception: )?)?(?:((?:Eval|Internal|Range|Reference|Syntax|Type|URI|)Error): )?(.*)$/i;
var Ze = class {
	match(t) {
		return "string" == typeof t;
	}
	coerce(t, e) {
		var i;
		var r = this.getInfos(t);
		var s = r[0];
		var n = r[1];
		return {
			type: null != s ? s : "Error",
			value: null != n ? n : t,
			stack: null == (i = e.syntheticException) ? void 0 : i.stack,
			synthetic: !0
		};
	}
	getInfos(t) {
		var e = "Error";
		var i = t;
		var r = t.match(Xe);
		return r && (e = r[1], i = r[2]), [e, i];
	}
};
var ti = [
	"fatal",
	"error",
	"warning",
	"log",
	"info",
	"debug"
];
function ei(t, e) {
	void 0 === e && (e = 40);
	var i = Object.keys(t);
	if (i.sort(), !i.length) return "[object has no keys]";
	for (var r = i.length; r > 0; r--) {
		var s = i.slice(0, r).join(", ");
		if (e >= s.length) return r === i.length ? s : s.length > e ? s.slice(0, e) + "..." : s;
	}
	return "";
}
var ii = class {
	match(t) {
		return "object" == typeof t && null !== t;
	}
	coerce(t, e) {
		var i;
		var r = this.getErrorPropertyFromObject(t);
		return r ? e.apply(r) : {
			type: this.getType(t),
			value: this.getValue(t),
			stack: null == (i = e.syntheticException) ? void 0 : i.stack,
			level: this.isSeverityLevel(t.level) ? t.level : "error",
			synthetic: !0
		};
	}
	getType(t) {
		return ot(t) ? t.constructor.name : "Error";
	}
	getValue(t) {
		if ("name" in t && "string" == typeof t.name) {
			var e = "'" + t.name + "' captured as exception";
			return "message" in t && "string" == typeof t.message && (e += " with message: '" + t.message + "'"), e;
		}
		if ("message" in t && "string" == typeof t.message) return t.message;
		var i = this.getObjectClassName(t);
		return (i && "Object" !== i ? "'" + i + "'" : "Object") + " captured as exception with keys: " + ei(t);
	}
	isSeverityLevel(t) {
		return J(t) && !K(t) && ti.indexOf(t) >= 0;
	}
	getErrorPropertyFromObject(t) {
		for (var e in t) if ({}.hasOwnProperty.call(t, e)) {
			var i = t[e];
			if (ye(i)) return i;
		}
	}
	getObjectClassName(t) {
		try {
			var e = Object.getPrototypeOf(t);
			return e ? e.constructor.name : void 0;
		} catch (t) {
			return;
		}
	}
};
var ri = class {
	match(t) {
		return ot(t);
	}
	coerce(t, e) {
		var i;
		var r = t.constructor.name;
		return {
			type: r,
			value: r + " captured as exception with keys: " + ei(t),
			stack: null == (i = e.syntheticException) ? void 0 : i.stack,
			synthetic: !0
		};
	}
};
var si = class {
	match(t) {
		return st(t);
	}
	coerce(t, e) {
		var i;
		return {
			type: "Error",
			value: "Primitive value captured as exception: " + String(t),
			stack: null == (i = e.syntheticException) ? void 0 : i.stack,
			synthetic: !0
		};
	}
};
var ni = class {
	match(t) {
		return nt(t, "PromiseRejectionEvent") || this.isCustomEventWrappingRejection(t);
	}
	isCustomEventWrappingRejection(t) {
		if (!ot(t)) return !1;
		try {
			var e = t.detail;
			return null != e && "object" == typeof e && "reason" in e;
		} catch (t) {
			return !1;
		}
	}
	coerce(t, e) {
		var i;
		var r = this.getUnhandledRejectionReason(t);
		return st(r) ? {
			type: "UnhandledRejection",
			value: "Non-Error promise rejection captured with value: " + String(r),
			stack: null == (i = e.syntheticException) ? void 0 : i.stack,
			synthetic: !0
		} : e.apply(r);
	}
	getUnhandledRejectionReason(t) {
		try {
			if ("reason" in t) return t.reason;
			if ("detail" in t && null != t.detail && "object" == typeof t.detail && "reason" in t.detail) return t.detail.reason;
		} catch (t) {}
		return t;
	}
};
var oi = "$message";
var ai = "$timestamp";
var li = /* @__PURE__ */ new Set([oi, ai]);
var ui = {
	enabled: !0,
	max_bytes: 32768
};
function hi(t) {
	var e;
	return t ? {
		enabled: null !== (e = t.enabled) && void 0 !== e ? e : ui.enabled,
		max_bytes: vi(t.max_bytes, ui.max_bytes)
	} : _({}, ui);
}
var di = class {
	constructor(t) {
		this.Pe = [], this.Oe = 0, this.Se = hi(t);
	}
	setConfig(t) {
		this.Se = hi(t), this.Fe();
	}
	add(t) {
		var e = function(t) {
			var e;
			try {
				e = L(t);
			} catch (t) {
				return;
			}
			try {
				var i = JSON.parse(e);
				if (!V(i)) return;
				var r = i;
				var s = r[oi];
				var n = r[ai];
				if (!J(s) || 0 === s.trim().length) return;
				if (!J(n) && !X(n)) return;
				return {
					step: r,
					json: e
				};
			} catch (t) {
				return;
			}
		}(t);
		if (e) {
			var i = function(t) {
				if ("undefined" != typeof TextEncoder) return new TextEncoder().encode(t).length;
				for (var e = encodeURIComponent(t), i = 0, r = 0; e.length > r; r++) "%" === e[r] ? (i += 1, r += 2) : i += 1;
				return i;
			}(e.json);
			i > this.Se.max_bytes || (this.Pe.push({
				step: e.step,
				bytes: i
			}), this.Oe += i, this.Fe());
		}
	}
	getAttachable() {
		return this.Pe.map(((t) => t.step));
	}
	clear() {
		this.Pe = [], this.Oe = 0;
	}
	size() {
		return this.Pe.length;
	}
	Fe() {
		for (; this.Oe > this.Se.max_bytes && this.Pe.length > 0;) {
			var t = this.Pe.shift();
			t && (this.Oe -= t.bytes);
		}
	}
};
function vi(t, e) {
	if (!X(t) || t === 1 / 0 || t === -1 / 0) return e;
	var i = Math.floor(t);
	return 0 > i ? e : i;
}
var ci = function(e, i) {
	var r = (void 0 === i ? {} : i).debugEnabled;
	var s = {
		k(i) {
			if (t && (c.DEBUG || h.POSTHOG_DEBUG || r) && !W(t.console) && t.console) {
				for (var s = ("__rrweb_original__" in t.console[i]) ? t.console[i].__rrweb_original__ : t.console[i], n = arguments.length, o = new Array(n > 1 ? n - 1 : 0), a = 1; n > a; a++) o[a - 1] = arguments[a];
				s(e, ...o);
			}
		},
		debug() {
			for (var t = arguments.length, e = new Array(t), i = 0; t > i; i++) e[i] = arguments[i];
			s.k("debug", ...e);
		},
		info() {
			for (var t = arguments.length, e = new Array(t), i = 0; t > i; i++) e[i] = arguments[i];
			s.k("log", ...e);
		},
		warn() {
			for (var t = arguments.length, e = new Array(t), i = 0; t > i; i++) e[i] = arguments[i];
			s.k("warn", ...e);
		},
		error() {
			for (var t = arguments.length, e = new Array(t), i = 0; t > i; i++) e[i] = arguments[i];
			s.k("error", ...e);
		},
		critical() {
			for (var t = arguments.length, i = new Array(t), r = 0; t > r; r++) i[r] = arguments[r];
			console.error(e, ...i);
		},
		uninitializedWarning(t) {
			s.error("You must initialize PostHog before calling " + t);
		},
		createLogger: (t, i) => ci(e + " " + t, i)
	};
	return s;
};
var fi = ci("[PostHog.js]");
var pi = fi.createLogger;
var _i = pi("[ExternalScriptsLoader]");
var gi = (t, e, i) => {
	if (t.config.disable_external_dependency_loading) return _i.warn(e + " was requested but loading of external scripts is disabled."), i("Loading of external scripts is disabled");
	var s = null == r ? void 0 : r.querySelectorAll("script");
	if (s) {
		for (var n, o = function() {
			if (s[a].src === e) {
				var t = s[a];
				return t.__posthog_loading_callback_fired ? { v: i() } : (t.addEventListener("load", ((e) => {
					t.__posthog_loading_callback_fired = !0, i(void 0, e);
				})), t.onerror = (t) => i(t), { v: void 0 });
			}
		}, a = 0; s.length > a; a++) if (n = o()) return n.v;
	}
	var l = () => {
		if (!r) return i("document not found");
		var s = r.createElement("script");
		if (s.type = "text/javascript", s.crossOrigin = "anonymous", s.src = e, s.onload = (t) => {
			s.__posthog_loading_callback_fired = !0, i(void 0, t);
		}, s.onerror = (t) => i(t), t.config.prepare_external_dependency_script && (s = t.config.prepare_external_dependency_script(s)), !s) return i("prepare_external_dependency_script returned null");
		if ("head" === t.config.external_scripts_inject_target) r.head.appendChild(s);
		else {
			var n;
			var o = r.querySelectorAll("body > script");
			o.length > 0 ? null == (n = o[0].parentNode) || n.insertBefore(s, o[0]) : r.body.appendChild(s);
		}
	};
	null != r && r.body ? l() : r?.addEventListener("DOMContentLoaded", l);
};
h.__PosthogExtensions__ = h.__PosthogExtensions__ || {}, h.__PosthogExtensions__.loadExternalDependency = (t, e, i) => {
	if ("remote-config" !== e) {
		var r;
		if (t.config.strict_script_versioning) r = t.requestRouter.endpointFor("assets", "/static/" + t.version + "/" + e + ".js");
		else {
			var s = "/static/" + e + ".js?v=" + t.version;
			if ("toolbar" === e) {
				var n = 3e5;
				s = s + "&t=" + Math.floor(Date.now() / n) * n;
			}
			r = t.requestRouter.endpointFor("assets", s);
		}
		gi(t, r, i);
	} else gi(t, t.requestRouter.endpointFor("assets", "/array/" + t.config.token + "/config.js"), i);
}, h.__PosthogExtensions__.loadSiteApp = (t, e, i) => {
	gi(t, t.requestRouter.endpointFor("api", e), i);
};
var mi = "$people_distinct_id";
var bi = "$device_id";
var yi = "$device_model";
var wi = "__alias";
var Ei = "__timers";
var xi = "$autocapture_disabled_server_side";
var Si = "$heatmaps_enabled_server_side";
var ki = "$exception_capture_enabled_server_side";
var Ti = "$error_tracking_suppression_rules";
var $i = "$error_tracking_capture_extension_exceptions";
var Ri = "$web_vitals_enabled_server_side";
var Pi = "$dead_clicks_enabled_server_side";
var Oi = "$product_tours_enabled_server_side";
var Ii = "$web_vitals_allowed_metrics";
var Ci = "$session_recording_remote_config";
var Mi = "$replay_sample_rate";
var Ai = "$replay_override_sampling";
var Fi = "$replay_override_linked_flag";
var Di = "$replay_override_url_trigger";
var Ni = "$replay_override_event_trigger";
var Ui = "$sesid";
var Li = "$session_is_sampled";
var ji = "$enabled_feature_flags";
var Bi = "$active_feature_flags";
var zi = "$early_access_features";
var Hi = "$feature_flag_details";
var qi = "$feature_flag_payloads";
var Vi = "$feature_flag_request_id";
var Gi = "$override_feature_flags";
var Wi = "$override_feature_flag_payloads";
var Ji = "$stored_person_properties";
var Ki = "$stored_group_properties";
var Yi = "$surveys";
var Qi = "$surveys_loaded_at";
var Xi = "$surveys_activated";
var Zi = "ph_product_tours";
var tr = "$flag_call_reported";
var er = "$flag_call_reported_session_id";
var ir = "$feature_flag_errors";
var rr = "$feature_flag_evaluated_at";
var sr = "$user_state";
var nr = "$client_session_props";
var or = "$capture_rate_limit";
var ar = "$initial_campaign_params";
var lr = "$initial_referrer_info";
var ur = "$initial_person_info";
var hr = "$epp";
var dr = "__POSTHOG_TOOLBAR__";
var vr = "$posthog_cookieless";
var cr = "$sdk_debug_extensions_init_method";
var fr = "$sdk_debug_extensions_init_time_ms";
var pr = "$sdk_debug_recording_script_not_loaded";
var _r = "PostHog loadExternalDependency extension not found.";
var gr = "on_reject";
var mr = "always";
var br = "anonymous";
var yr = "identified";
var wr = "identified_only";
var Er = "visibilitychange";
var xr = "beforeunload";
var Sr = "$pageview";
var kr = "$pageleave";
var Tr = "$identify";
var $r = "$groupidentify";
function Rr(t, e) {
	H(t) && t.forEach(e);
}
function Pr(t, e) {
	if (!Q(t)) if (H(t)) t.forEach(e);
	else if (et(t)) t.forEach(((t, i) => e(t, i)));
	else for (var i in t) B.call(t, i) && e(t[i], i);
}
var Or = function(t) {
	for (var e = arguments.length, i = new Array(e > 1 ? e - 1 : 0), r = 1; e > r; r++) i[r - 1] = arguments[r];
	for (var s of i) for (var n in s) void 0 !== s[n] && (t[n] = s[n]);
	return t;
};
function Ir(t) {
	for (var e = Object.keys(t), i = e.length, r = new Array(i); i--;) r[i] = [e[i], t[e[i]]];
	return r;
}
var Cr = function(t) {
	try {
		return t();
	} catch (t) {
		return;
	}
};
var Mr = function(t) {
	return function() {
		try {
			for (var e = arguments.length, i = new Array(e), r = 0; e > r; r++) i[r] = arguments[r];
			return t.apply(this, i);
		} catch (t) {
			fi.critical("Implementation error. Please turn on debug mode and open a ticket on https://app.posthog.com/home#panel=support%3Asupport%3A."), fi.critical(t);
		}
	};
};
var Ar = function(t) {
	var e = {};
	return Pr(t, (function(t, i) {
		(J(t) && t.length > 0 || X(t)) && (e[i] = t);
	})), e;
};
var Fr = [
	"herokuapp.com",
	"vercel.app",
	"netlify.app"
];
function Dr(t) {
	var e = null == t ? void 0 : t.hostname;
	if (!J(e)) return !1;
	var i = e.split(".").slice(-2).join(".");
	for (var r of Fr) if (i === r) return !1;
	return !0;
}
function Nr(t, e, i, r) {
	var s = null != r ? r : {};
	var n = s.capture;
	var o = s.passive;
	t?.addEventListener(e, i, {
		capture: void 0 !== n && n,
		passive: void 0 === o || o
	});
}
function Ur(t) {
	return "ph_toolbar_internal" === t.name;
}
Math.trunc || (Math.trunc = function(t) {
	return 0 > t ? Math.ceil(t) : Math.floor(t);
}), Number.isInteger || (Number.isInteger = function(t) {
	return X(t) && isFinite(t) && Math.floor(t) === t;
});
var Lr = class Lr {
	constructor(t) {
		if (this.bytes = t, 16 !== t.length) throw new TypeError("not 128-bit length");
	}
	static fromFieldsV7(t, e, i, r) {
		if (!Number.isInteger(t) || !Number.isInteger(e) || !Number.isInteger(i) || !Number.isInteger(r) || 0 > t || 0 > e || 0 > i || 0 > r || t > 0xffffffffffff || e > 4095 || i > 1073741823 || r > 4294967295) throw new RangeError("invalid field value");
		var s = /* @__PURE__ */ new Uint8Array(16);
		return s[0] = t / Math.pow(2, 40), s[1] = t / Math.pow(2, 32), s[2] = t / Math.pow(2, 24), s[3] = t / Math.pow(2, 16), s[4] = t / Math.pow(2, 8), s[5] = t, s[6] = 112 | e >>> 8, s[7] = e, s[8] = 128 | i >>> 24, s[9] = i >>> 16, s[10] = i >>> 8, s[11] = i, s[12] = r >>> 24, s[13] = r >>> 16, s[14] = r >>> 8, s[15] = r, new Lr(s);
	}
	toString() {
		for (var t = "", e = 0; this.bytes.length > e; e++) t = t + (this.bytes[e] >>> 4).toString(16) + (15 & this.bytes[e]).toString(16), 3 !== e && 5 !== e && 7 !== e && 9 !== e || (t += "-");
		if (36 !== t.length) throw new Error("Invalid UUIDv7 was generated");
		return t;
	}
	clone() {
		return new Lr(this.bytes.slice(0));
	}
	equals(t) {
		return 0 === this.compareTo(t);
	}
	compareTo(t) {
		for (var e = 0; 16 > e; e++) {
			var i = this.bytes[e] - t.bytes[e];
			if (0 !== i) return Math.sign(i);
		}
		return 0;
	}
};
var jr = class {
	constructor() {
		this.S = 0, this.C = 0, this.I = new Hr();
	}
	generate() {
		var t = this.generateOrAbort();
		if (W(t)) {
			this.S = 0;
			var e = this.generateOrAbort();
			if (W(e)) throw new Error("Could not generate UUID after timestamp reset");
			return e;
		}
		return t;
	}
	generateOrAbort() {
		var t = Date.now();
		if (t > this.S) this.S = t, this.M();
		else {
			if (this.S >= t + 1e4) return;
			this.C++, this.C > 4398046511103 && (this.S++, this.M());
		}
		return Lr.fromFieldsV7(this.S, Math.trunc(this.C / Math.pow(2, 30)), this.C & Math.pow(2, 30) - 1, this.I.nextUint32());
	}
	M() {
		this.C = 1024 * this.I.nextUint32() + (1023 & this.I.nextUint32());
	}
};
var Br;
var zr = (t) => {
	if ("undefined" != typeof UUIDV7_DENY_WEAK_RNG && UUIDV7_DENY_WEAK_RNG) throw new Error("no cryptographically strong RNG available");
	for (var e = 0; t.length > e; e++) t[e] = 65536 * Math.trunc(65536 * Math.random()) + Math.trunc(65536 * Math.random());
	return t;
};
t && !W(t.crypto) && crypto.getRandomValues && (zr = (t) => crypto.getRandomValues(t));
var Hr = class {
	constructor() {
		this.R = /* @__PURE__ */ new Uint32Array(8), this.O = 1 / 0;
	}
	nextUint32() {
		return this.R.length > this.O || (zr(this.R), this.O = 0), this.R[this.O++];
	}
};
var qr = () => Vr().toString();
var Vr = () => (Br || (Br = new jr())).generate();
var Gr = "";
var Wr = /[a-z0-9][a-z0-9-]+\.[a-z]{2,}$/i;
var Jr = {
	N: () => !!r,
	F(t) {
		fi.error("cookieStore error: " + t);
	},
	A(t) {
		if (r) {
			try {
				for (var e = t + "=", i = r.cookie.split(";").filter(((t) => t.length)), s = 0; i.length > s; s++) {
					for (var n = i[s]; " " == n.charAt(0);) n = n.substring(1, n.length);
					if (0 === n.indexOf(e)) return decodeURIComponent(n.substring(e.length, n.length));
				}
			} catch (t) {}
			return null;
		}
	},
	D(t) {
		var e;
		try {
			e = JSON.parse(Jr.A(t)) || {};
		} catch (t) {}
		return e;
	},
	q(t, e, i, s, n) {
		if (!r) return !1;
		try {
			var o = "";
			var a = "";
			var l = function(t, e) {
				if (e) {
					var i = function(t, e) {
						if (void 0 === e && (e = r), Gr) return Gr;
						if (!e) return "";
						if (["localhost", "127.0.0.1"].includes(t)) return "";
						for (var i = t.split("."), s = Math.min(i.length, 8), n = "dmn_chk_" + qr(); !Gr && s--;) {
							var o = i.slice(s).join(".");
							var a = n + "=1;domain=." + o + ";path=/";
							e.cookie = a + ";max-age=3", e.cookie.includes(n) && (e.cookie = a + ";max-age=0", Gr = o);
						}
						return Gr;
					}(t);
					if (!i) {
						var s = ((t) => {
							var e = t.match(Wr);
							return e ? e[0] : "";
						})(t);
						s !== i && fi.info("Warning: cookie subdomain discovery mismatch", s, i), i = s;
					}
					return i ? "; domain=." + i : "";
				}
				return "";
			}(r.location.hostname, s);
			if (i) {
				var u = /* @__PURE__ */ new Date();
				u.setTime(u.getTime() + 864e5 * i), o = "; expires=" + u.toUTCString();
			}
			n && (a = "; secure");
			var h = t + "=" + encodeURIComponent(JSON.stringify(e)) + o + "; SameSite=Lax; path=/" + l + a;
			return h.length > 3686.4 && fi.warn("cookieStore warning: large cookie, len=" + h.length), r.cookie = h, !0;
		} catch (t) {
			return !1;
		}
	},
	P(t, e) {
		if (null != r && r.cookie) try {
			Jr.q(t, "", -1, e);
		} catch (t) {
			return;
		}
	}
};
var Kr = null;
var Yr = {
	N() {
		if (!Y(Kr)) return Kr;
		var e = !0;
		if (W(t)) e = !1;
		else try {
			var i = "__mplssupport__";
			Yr.q(i, "xyz"), "\"xyz\"" !== Yr.A(i) && (e = !1), Yr.P(i);
		} catch (t) {
			e = !1;
		}
		return e || fi.error("localStorage unsupported; falling back to cookie store"), Kr = e, e;
	},
	F(t) {
		fi.error("localStorage error: " + t);
	},
	A(e) {
		try {
			return null == t ? void 0 : t.localStorage.getItem(e);
		} catch (t) {
			Yr.F(t);
		}
		return null;
	},
	D(t) {
		try {
			return JSON.parse(Yr.A(t)) || {};
		} catch (t) {}
		return null;
	},
	q(e, i) {
		try {
			return t?.localStorage.setItem(e, JSON.stringify(i)), !0;
		} catch (t) {
			Yr.F(t);
		}
		return !1;
	},
	P(e) {
		try {
			t?.localStorage.removeItem(e);
		} catch (t) {
			Yr.F(t);
		}
	}
};
var Qr = [
	bi,
	"distinct_id",
	Ui,
	Li,
	hr,
	ur,
	sr
];
var Xr = {};
var Zr = {
	N: () => !0,
	F(t) {
		fi.error("memoryStorage error: " + t);
	},
	A: (t) => Xr[t] || null,
	D: (t) => Xr[t] || null,
	q: (t, e) => (Xr[t] = e, !0),
	P(t) {
		delete Xr[t];
	}
};
var ts = null;
var es = {
	N() {
		if (!Y(ts)) return ts;
		if (ts = !0, W(t)) ts = !1;
		else try {
			var e = "__support__";
			es.q(e, "xyz"), "\"xyz\"" !== es.A(e) && (ts = !1), es.P(e);
		} catch (t) {
			ts = !1;
		}
		return ts;
	},
	F(t) {
		fi.error("sessionStorage error: ", t);
	},
	A(e) {
		try {
			return null == t ? void 0 : t.sessionStorage.getItem(e);
		} catch (t) {
			es.F(t);
		}
		return null;
	},
	D(t) {
		try {
			return JSON.parse(es.A(t)) || null;
		} catch (t) {}
		return null;
	},
	q(e, i) {
		try {
			return t?.sessionStorage.setItem(e, JSON.stringify(i)), !0;
		} catch (t) {
			es.F(t);
		}
		return !1;
	},
	P(e) {
		try {
			t?.sessionStorage.removeItem(e);
		} catch (t) {
			es.F(t);
		}
	}
};
var is = class {
	constructor(t) {
		this._instance = t;
	}
	get Se() {
		return this._instance.config;
	}
	get consent() {
		return this.Ne() ? 0 : this.De;
	}
	isOptedOut() {
		return this.Se.cookieless_mode === mr || this.isRejected() || -1 === this.consent && this.Se.cookieless_mode === gr;
	}
	isOptedIn() {
		return !this.isOptedOut();
	}
	isExplicitlyOptedOut() {
		return 0 === this.consent;
	}
	isRejected() {
		return 0 === this.consent || -1 === this.consent && this.Se.opt_out_capturing_by_default;
	}
	optInOut(t) {
		this.qe.q(this.je, t ? 1 : 0, this.Se.cookie_expiration, this.Se.cross_subdomain_cookie, this.Se.secure_cookie);
	}
	reset() {
		this.qe.P(this.je, this.Se.cross_subdomain_cookie);
	}
	get je() {
		var t = this._instance.config;
		var e = t.token;
		var i = t.opt_out_capturing_cookie_prefix;
		return t.consent_persistence_name || (i ? i + e : "__ph_opt_in_out_" + e);
	}
	get De() {
		var t = this.qe.A(this.je);
		return lt(t) ? 1 : D(ut, t) ? 0 : -1;
	}
	get qe() {
		var t = this.Se.opt_out_capturing_persistence_type;
		var e = "localStorage" === t ? Yr : Jr;
		if (!this.He || this.He !== e) {
			this.He = e;
			var i = "localStorage" === t ? Jr : Yr;
			i.A(this.je) && (this.He.A(this.je) || this.optInOut(lt(i.A(this.je))), i.P(this.je, this.Se.cross_subdomain_cookie));
		}
		return this.He;
	}
	Ne() {
		return !!this.Se.respect_dnt && [
			null == i ? void 0 : i.doNotTrack,
			null == i ? void 0 : i.msDoNotTrack,
			h.doNotTrack
		].some(((t) => lt(t)));
	}
};
function rs(t, e) {
	var i;
	var r = null == t || null == (i = t.config) ? void 0 : i.get_current_url;
	if (!q(r)) return e;
	try {
		var s = r(e);
		return J(s) && s ? s : e;
	} catch (t) {
		return fi.error("Error in get_current_url, falling back to window.location.href", t), e;
	}
}
var ss = 1;
var ns = 3;
var os = 11;
function as(t) {
	return t instanceof Element && (t.id === dr || !(null == t.closest || !t.closest(".toolbar-global-fade-container")));
}
function ls(t) {
	return !!t && t.nodeType === ss;
}
function us(t, e) {
	return !!t && !!t.tagName && t.tagName.toLowerCase() === e.toLowerCase();
}
function hs(t) {
	return !!t && t.nodeType === ns;
}
function ds(t) {
	return !!t && t.nodeType === os && ls(t.host);
}
var vs = 1e3;
function cs(t) {
	return t ? N(t).split(/\s+/) : [];
}
function fs(e, i) {
	var r = function(e) {
		var i;
		var r = null == t || null == (i = t.location) ? void 0 : i.href;
		return W(r) ? void 0 : rs(e, r);
	}(i);
	return !!(r && e && e.some(((t) => r.match(t))));
}
function ps(t) {
	var e = "";
	switch (typeof t.className) {
		case "string":
			e = t.className;
			break;
		case "object":
			e = (t.className && "baseVal" in t.className ? t.className.baseVal : null) || t.getAttribute("class") || "";
			break;
		default: e = "";
	}
	return cs(e);
}
function _s(t) {
	return Q(t) ? null : N(t).split(/(\s+)/).filter(((t) => Ls(t))).join("").replace(/[\r\n]/g, " ").replace(/[ ]+/g, " ").substring(0, 255);
}
function gs(t) {
	var e = "";
	return Is(t) && !Cs(t) && t.childNodes && t.childNodes.length && Pr(t.childNodes, (function(t) {
		var i;
		hs(t) && t.textContent && (e += null !== (i = _s(t.textContent)) && void 0 !== i ? i : "");
	})), N(e);
}
function ms(t) {
	return W(t.target) ? t.srcElement || null : null != (e = t.target) && e.shadowRoot ? t.composedPath()[0] || null : t.target || null;
	var e;
}
var bs = [
	"a",
	"button",
	"form",
	"input",
	"select",
	"textarea",
	"label"
];
function ys(t, e) {
	if (W(e)) return !0;
	var i;
	var r = function(t) {
		if (e.some(((e) => function(t, e) {
			var i = t.matches || t.matchesSelector || t.msMatchesSelector || t.mozMatchesSelector || t.webkitMatchesSelector || t.oMatchesSelector;
			try {
				return !!i && i.call(t, e);
			} catch (t) {
				return !1;
			}
		}(t, e)))) return { v: !0 };
	};
	for (var s of t) if (i = r(s)) return i.v;
	return !1;
}
function ws(t) {
	var e = t.parentNode;
	return !(!e || !ls(e)) && e;
}
var Es = [".ph-no-autocapture", "[data-ph-no-autocapture]"];
var xs = [
	"next",
	"previous",
	"prev",
	">",
	"<"
];
var Ss = [
	...xs,
	"+",
	"-",
	"−",
	"–"
];
var ks = (t, e) => /[a-z0-9]/i.test(e) ? t.includes(e) : t === e;
var Ts = [".ph-no-rageclick", ".ph-no-capture"];
var $s = [
	"",
	"text",
	"search",
	"email",
	"password",
	"url",
	"tel",
	"number"
];
function Rs(e, i) {
	if (!t || Ps(e)) return !1;
	var r;
	var s;
	var n;
	var o;
	var a;
	if (tt(i) ? (r = !!i && Ts, s = void 0, n = !1) : (r = null !== (o = null == i ? void 0 : i.css_selector_ignorelist) && void 0 !== o ? o : Ts, s = null == i ? void 0 : i.content_ignorelist, n = null !== (a = null == i ? void 0 : i.ignore_text_selection) && void 0 !== a && a), !1 === r) return !1;
	if (n && function(t) {
		return !(!t || !ls(t)) && (!!us(t, "textarea") || (us(t, "input") ? D($s, (t.getAttribute("type") || "").toLowerCase()) : function(t) {
			if (t.isContentEditable) return !0;
			var e = null == t.getAttribute ? void 0 : t.getAttribute("contenteditable");
			return "true" === e || "" === e;
		}(t)));
	}(e)) return !1;
	var l = Os(e, !1).targetElementList;
	return !function(t, e) {
		if (!1 === t || W(t)) return !1;
		var i;
		if (!0 === t) i = xs;
		else {
			if (!H(t)) return !1;
			if (t.length > 10) return fi.error("[PostHog] content_ignorelist array cannot exceed 10 items. Use css_selector_ignorelist for more complex matching."), !1;
			i = t.map(((t) => t.toLowerCase()));
		}
		return e.some(((t) => {
			var e = t.safeText;
			var r = t.ariaLabel;
			return i.some(((t) => ks(e, t) || ks(r, t)));
		}));
	}(s, l.map(((t) => {
		var e;
		return {
			safeText: gs(t).toLowerCase(),
			ariaLabel: (null == (e = t.getAttribute("aria-label")) ? void 0 : e.toLowerCase().trim()) || ""
		};
	}))) && !ys(l, r);
}
var Ps = (t) => !t || us(t, "html") || !ls(t);
var Os = (e, i) => {
	if (!t || Ps(e)) return {
		parentIsUsefulElement: !1,
		targetElementList: []
	};
	for (var r = !1, s = [e], n = e; n.parentNode && !us(n, "body");) if (ds(n.parentNode)) s.push(n.parentNode.host), n = n.parentNode.host;
	else {
		var o = ws(n);
		if (!o) break;
		if (i || bs.indexOf(o.tagName.toLowerCase()) > -1) r = !0;
		else try {
			var a = t.getComputedStyle(o);
			a && "pointer" === a.getPropertyValue("cursor") && (r = !0);
		} catch (t) {}
		s.push(o), n = o;
	}
	return {
		parentIsUsefulElement: r,
		targetElementList: s
	};
};
function Is(t) {
	for (var e = /* @__PURE__ */ new Set(), i = 0, r = t; r.parentNode && !us(r, "body"); r = r.parentNode) {
		if (i++ >= vs || e.has(r)) return !1;
		e.add(r);
		var s = ps(r);
		if (D(s, "ph-sensitive") || D(s, "ph-no-capture")) return !1;
	}
	if (D(ps(t), "ph-include")) return !0;
	var n = t.type || "";
	if (J(n)) switch (n.toLowerCase()) {
		case "hidden":
		case "password": return !1;
	}
	var o = t.name || t.id || "";
	return !J(o) || !/^cc|cardnum|ccnum|creditcard|csc|cvc|cvv|exp|pass|pwd|routing|seccode|securitycode|securitynum|socialsec|socsec|ssn/i.test(o.replace(/[^a-zA-Z0-9]/g, ""));
}
function Cs(t) {
	return !!(us(t, "input") && ![
		"button",
		"checkbox",
		"submit",
		"reset"
	].includes(t.type) || us(t, "select") || us(t, "textarea") || "true" === t.getAttribute("contenteditable"));
}
var Ms = "(4[0-9]{12}(?:[0-9]{3})?)|(5[1-5][0-9]{14})|(6(?:011|5[0-9]{2})[0-9]{12})|(3[47][0-9]{13})|(3(?:0[0-5]|[68][0-9])[0-9]{11})|((?:2131|1800|35[0-9]{3})[0-9]{11})";
var As = new RegExp("^(?:" + Ms + ")$");
var Fs = new RegExp(Ms);
var Ds = "\\d{3}-?\\d{2}-?\\d{4}";
var Ns = new RegExp("^(" + Ds + ")$");
var Us = new RegExp("(" + Ds + ")");
function Ls(t, e) {
	if (void 0 === e && (e = !0), Q(t)) return !1;
	if (J(t)) {
		if (t = N(t), (e ? As : Fs).test((t || "").replace(/[- ]/g, ""))) return !1;
		if ((e ? Ns : Us).test(t)) return !1;
	}
	return !0;
}
function js(t) {
	var e = gs(t);
	return Ls(e = (e + " " + Bs(t)).trim()) ? e : "";
}
function Bs(t) {
	var e = "";
	return t && t.childNodes && t.childNodes.length && Pr(t.childNodes, (function(t) {
		var i;
		if (t && "span" === (null == (i = t.tagName) ? void 0 : i.toLowerCase())) try {
			var r = gs(t);
			e = (e + " " + r).trim(), t.childNodes && t.childNodes.length && (e = (e + " " + Bs(t)).trim());
		} catch (t) {
			fi.error("[AutoCapture]", t);
		}
	})), e;
}
function zs(t) {
	return t.replace(/"|\\"/g, "\\\"");
}
function Hs(t) {
	var e = t.attr__class;
	return e ? H(e) ? e : cs(e) : void 0;
}
var qs = pi("[Dead Clicks]");
var Vs = () => !0;
var Gs = (t) => {
	var e;
	var i = !(null == (e = t.instance.persistence) || !e.get_property(Pi));
	var r = t.instance.config.capture_dead_clicks;
	return tt(r) ? r : !!V(r) || i;
};
var Ws = class {
	get lazyLoadedDeadClicksAutocapture() {
		return this.Be;
	}
	constructor(t, e, i) {
		this.instance = t, this.isEnabled = e, this.onCapture = i, this.startIfEnabledOrStop();
	}
	onRemoteConfig(t) {
		"captureDeadClicks" in t && (this.instance.persistence && this.instance.persistence.register({ [Pi]: t.captureDeadClicks }), this.startIfEnabledOrStop());
	}
	startIfEnabledOrStop() {
		this.isEnabled(this) ? this.Ue((() => {
			this.ze();
		})) : this.stop();
	}
	Ue(t) {
		var e;
		var i;
		null != (e = h.__PosthogExtensions__) && e.initDeadClicksAutocapture ? t() : null == (i = h.__PosthogExtensions__) || null == i.loadExternalDependency || i.loadExternalDependency(this.instance, "dead-clicks-autocapture", ((e) => {
			e ? qs.error("failed to load script", e) : t();
		}));
	}
	ze() {
		var t;
		if (r) {
			if (!this.Be && null != (t = h.__PosthogExtensions__) && t.initDeadClicksAutocapture) {
				var e = V(this.instance.config.capture_dead_clicks) ? this.instance.config.capture_dead_clicks : {};
				e.__onCapture = this.onCapture, this.Be = h.__PosthogExtensions__.initDeadClicksAutocapture(this.instance, e), this.Be.start(r), qs.info("starting...");
			}
		} else qs.error("`document` not found. Cannot start.");
	}
	stop() {
		this.Be && (this.Be.stop(), this.Be = void 0, qs.info("stopping..."));
	}
};
var Js = pi("[SegmentIntegration]");
var Ks = "posthog-js";
function Ys(t, e) {
	var i = void 0 === e ? {} : e;
	var r = i.organization;
	var s = i.projectId;
	var n = i.prefix;
	var o = i.severityAllowList;
	var a = void 0 === o ? ["error"] : o;
	var l = i.sendExceptionsToPostHog;
	var u = void 0 === l || l;
	return (e) => {
		var i;
		var o;
		var l;
		var h;
		var d;
		if ("*" !== a && !a.includes(e.level) || !t.__loaded) return e;
		e.tags || (e.tags = {});
		var v = t.requestRouter.endpointFor("ui", "/project/" + t.config.token + "/person/" + t.get_distinct_id());
		e.tags["PostHog Person URL"] = v, t.sessionRecordingStarted() && (e.tags["PostHog Recording URL"] = t.get_session_replay_url({ withTimestamp: !0 }));
		var c;
		var f = (null == (i = e.exception) ? void 0 : i.values) || [];
		var p = f.map(((t) => _({}, t, { stacktrace: t.stacktrace ? _({}, t.stacktrace, {
			type: "raw",
			frames: (t.stacktrace.frames || []).map(((t) => _({}, t, { platform: "web:javascript" })))
		}) : void 0 })));
		var g = {
			$exception_message: (null == (o = f[0]) ? void 0 : o.value) || e.message,
			$exception_type: null == (l = f[0]) ? void 0 : l.type,
			$exception_level: e.level,
			$exception_list: p,
			$sentry_event_id: e.event_id,
			$sentry_exception: e.exception,
			$sentry_exception_message: (null == (h = f[0]) ? void 0 : h.value) || e.message,
			$sentry_exception_type: null == (d = f[0]) ? void 0 : d.type,
			$sentry_tags: e.tags
		};
		return r && s && (g.$sentry_url = (n || "https://sentry.io/organizations/") + r + "/issues/?project=" + s + "&query=" + e.event_id), u && (null == (c = t.exceptions) || c.sendExceptionEvent(g)), e;
	};
}
var Qs = class {
	constructor(t, e, i, r, s, n) {
		this.name = Ks, this.setupOnce = function(o) {
			o(Ys(t, {
				organization: e,
				projectId: i,
				prefix: r,
				severityAllowList: s,
				sendExceptionsToPostHog: null == n || n
			}));
		};
	}
};
var Xs = class {
	constructor(t) {
		this.Ve = (t, e, i) => {
			i && (i.noSessionId || i.activityTimeout || i.sessionPastMaximumLength || i.crossTabAdoption) && (fi.info("[PageViewManager] Session rotated, clearing pageview state", {
				sessionId: t,
				changeReason: i
			}), this.We = void 0, this._instance.scrollManager.resetContext());
		}, this._instance = t, this.Ze();
	}
	Ze() {
		var t;
		this.Ge = null == (t = this._instance.sessionManager) ? void 0 : t.onSessionId(this.Ve);
	}
	destroy() {
		var t;
		null == (t = this.Ge) || t.call(this), this.Ge = void 0;
	}
	doPageView(e, i) {
		var r;
		var s = this.Qe(e, i);
		return this.We = {
			pathname: null !== (r = null == t ? void 0 : t.location.pathname) && void 0 !== r ? r : "",
			pageViewId: i,
			timestamp: e
		}, this._instance.scrollManager.resetContext(), s;
	}
	doPageLeave(t) {
		var e;
		return this.Qe(t, null == (e = this.We) ? void 0 : e.pageViewId);
	}
	doEvent() {
		var t;
		return { $pageview_id: null == (t = this.We) ? void 0 : t.pageViewId };
	}
	Qe(t, e) {
		var i = this.We;
		if (!i) return { $pageview_id: e };
		var r = {
			$pageview_id: e,
			$prev_pageview_id: i.pageViewId
		};
		var s = this._instance.scrollManager.getContext();
		if (s && !this._instance.config.disable_scroll_properties) {
			var n = s.maxScrollHeight;
			var o = s.lastScrollY;
			var a = s.maxScrollY;
			var l = s.maxContentHeight;
			var u = s.lastContentY;
			var h = s.maxContentY;
			if (!(W(n) || W(o) || W(a) || W(l) || W(u) || W(h))) {
				n = Math.ceil(n), o = Math.ceil(o), a = Math.ceil(a), l = Math.ceil(l), u = Math.ceil(u), h = Math.ceil(h);
				var d = n > 1 ? ht(o / n, 0, 1, fi) : 1;
				var v = n > 1 ? ht(a / n, 0, 1, fi) : 1;
				var c = l > 1 ? ht(u / l, 0, 1, fi) : 1;
				var f = l > 1 ? ht(h / l, 0, 1, fi) : 1;
				r = Or(r, {
					$prev_pageview_last_scroll: o,
					$prev_pageview_last_scroll_percentage: d,
					$prev_pageview_max_scroll: a,
					$prev_pageview_max_scroll_percentage: v,
					$prev_pageview_last_content: u,
					$prev_pageview_last_content_percentage: c,
					$prev_pageview_max_content: h,
					$prev_pageview_max_content_percentage: f
				});
			}
		}
		return i.pathname && (r.$prev_pageview_pathname = i.pathname), i.timestamp && (r.$prev_pageview_duration = (t.getTime() - i.timestamp.getTime()) / 1e3), r;
	}
};
var Zs = ["flags", "surveys"];
var tn = {
	[mi]: { exposure: "hidden" },
	[wi]: { exposure: "hidden" },
	__cmpns: { exposure: "hidden" },
	[Ei]: { exposure: "hidden" },
	[xi]: { exposure: "event" },
	[Si]: { exposure: "hidden" },
	[ki]: { exposure: "event" },
	[Ti]: { exposure: "hidden" },
	[$i]: { exposure: "event" },
	[Ri]: { exposure: "event" },
	[Pi]: { exposure: "event" },
	[Oi]: { exposure: "hidden" },
	[Ii]: { exposure: "event" },
	[Ci]: { exposure: "hidden" },
	$session_recording_enabled_server_side: { exposure: "hidden" },
	[Ui]: { exposure: "hidden" },
	[Li]: { exposure: "event" },
	[Mi]: {
		exposure: "event",
		shouldSkipFromEventProperties: (t) => Y(t)
	},
	$session_past_minimum_duration: { exposure: "event" },
	$session_recording_url_trigger_activated_session: { exposure: "event" },
	$session_recording_event_trigger_activated_session: { exposure: "event" },
	$debug_first_full_snapshot_timestamp: { exposure: "event" },
	$sess_rec_flush_size: { exposure: "hidden" },
	[ji]: {
		exposure: "derived",
		storageGroup: "flags",
		shouldSkipFromEventProperties: (t, e) => e(),
		transformToEventProperties(t) {
			if (!V(t)) return {};
			for (var e = {}, i = Object.keys(t), r = 0; i.length > r; r++) e["$feature/" + i[r]] = t[i[r]];
			return e;
		}
	},
	[Bi]: {
		exposure: "event",
		storageGroup: "flags"
	},
	[zi]: { exposure: "hidden" },
	[Hi]: {
		exposure: "hidden",
		storageGroup: "flags"
	},
	[qi]: {
		exposure: "event",
		storageGroup: "flags"
	},
	[Vi]: {
		exposure: "event",
		storageGroup: "flags",
		volatile: !0
	},
	[Gi]: { exposure: "event" },
	[Wi]: { exposure: "hidden" },
	[Ji]: { exposure: "hidden" },
	[Ki]: { exposure: "hidden" },
	[Yi]: {
		exposure: "hidden",
		storageGroup: "surveys"
	},
	[Qi]: {
		exposure: "hidden",
		storageGroup: "surveys",
		volatile: !0
	},
	[Xi]: { exposure: "event" },
	[Zi]: { exposure: "hidden" },
	$product_tours_activated: { exposure: "hidden" },
	$conversations_widget_session_id: { exposure: "event" },
	$conversations_ticket_id: { exposure: "event" },
	$conversations_widget_state: { exposure: "event" },
	$conversations_user_traits: { exposure: "event" },
	[tr]: { exposure: "hidden" },
	[er]: { exposure: "hidden" },
	[ir]: { exposure: "hidden" },
	[rr]: {
		exposure: "hidden",
		storageGroup: "flags",
		volatile: !0
	},
	[sr]: { exposure: "hidden" },
	[nr]: { exposure: "hidden" },
	[or]: { exposure: "hidden" },
	[ar]: { exposure: "hidden" },
	[lr]: { exposure: "hidden" },
	[ur]: { exposure: "hidden" },
	[hr]: { exposure: "hidden" },
	[Ai]: { exposure: "event" },
	[Fi]: { exposure: "event" },
	[Di]: { exposure: "event" },
	[Ni]: { exposure: "event" },
	[cr]: { exposure: "event" },
	[fr]: { exposure: "event" },
	[pr]: { exposure: "event" },
	$sdk_debug_replay_event_trigger_status: { exposure: "event" },
	$sdk_debug_replay_linked_flag_trigger_status: { exposure: "event" },
	$sdk_debug_replay_matched_recording_trigger_groups: { exposure: "event" },
	$sdk_debug_replay_remote_trigger_matching_config: { exposure: "event" },
	$sdk_debug_replay_trigger_groups_count: { exposure: "event" },
	$sdk_debug_replay_url_trigger_status: { exposure: "event" },
	$session_recording_start_reason: { exposure: "event" }
};
var en = [
	["$posthog_sr_group_event_trigger_", { exposure: "hidden" }],
	["$posthog_sr_group_url_trigger_", { exposure: "hidden" }],
	["$posthog_sr_group_sampling_", { exposure: "hidden" }]
];
var rn = (t) => {
	var e = tn[t];
	if (e) return e;
	for (var i of en) {
		var r = i[1];
		if (0 === t.indexOf(i[0])) return r;
	}
};
var sn = (t) => {
	var e = null == r ? void 0 : r.createElement("a");
	return W(e) ? null : (e.href = t, e);
};
var nn = function(t, e) {
	for (var i, r = ((t.split("#")[0] || "").split(/\?(.*)/)[1] || "").replace(/^\?+/g, "").split("&"), s = 0; r.length > s; s++) {
		var n = r[s].split("=");
		if (n[0] === e) {
			i = n;
			break;
		}
	}
	if (!H(i) || 2 > i.length) return "";
	var o = i[1];
	try {
		o = decodeURIComponent(o);
	} catch (t) {
		fi.error("Skipping decoding for malformed query param: " + o);
	}
	return o.replace(/\+/g, " ");
};
var on = function(t, e, i) {
	if (!t || !e || !e.length) return t;
	for (var r = t.split("#"), s = r[1], n = (r[0] || "").split("?"), o = n[1], a = n[0], l = (o || "").split("&"), u = [], h = 0; l.length > h; h++) {
		var d = l[h].split("=");
		H(d) && (e.includes(d[0]) ? u.push(d[0] + "=" + i) : u.push(l[h]));
	}
	var v = a;
	return null != o && (v += "?" + u.join("&")), null != s && (v += "#" + s), v;
};
var an = function(t, e) {
	var i = t.match(new RegExp(e + "=([^&]*)"));
	return i ? i[1] : null;
};
var ln = (t, e) => t >= e && d();
var un = (t, e, i, r) => {
	if (0 === t) {
		if (d()) {
			var s = e + 1;
			return s === i && r(), s;
		}
		return e;
	}
	return 0;
};
var hn = "https?://(.*)";
var dn = [
	"gclid",
	"gclsrc",
	"dclid",
	"gbraid",
	"wbraid",
	"fbclid",
	"msclkid",
	"twclid",
	"li_fat_id",
	"igshid",
	"ttclid",
	"rdt_cid",
	"epik",
	"qclid",
	"sccid",
	"irclid",
	"_kx"
];
var vn = [
	"utm_source",
	"utm_medium",
	"utm_campaign",
	"utm_content",
	"utm_term",
	"gad_source",
	"mc_cid",
	...dn
];
var cn = "<masked>";
var fn = ["li_fat_id"];
function pn(t, e, i) {
	if (!r) return {};
	var s;
	var n = e ? [...dn, ...i || []] : [];
	var o = _n(on(r.URL, n, cn), t);
	return Or((s = {}, Pr(fn, (function(t) {
		var e = Jr.A(t);
		s[t] = e || null;
	})), s), o);
}
function _n(t, e) {
	var i = vn.concat(e || []);
	var r = {};
	return Pr(i, (function(e) {
		r[e] = nn(t, e) || null;
	})), r;
}
function gn(t) {
	var e = function(t) {
		return t ? 0 === t.search(hn + "google.([^/?]*)") ? "google" : 0 === t.search(hn + "bing.com") ? "bing" : 0 === t.search(hn + "yahoo.com") ? "yahoo" : 0 === t.search(hn + "duckduckgo.com") ? "duckduckgo" : null : null;
	}(t);
	var i = "yahoo" != e ? "q" : "p";
	var s = {};
	if (!Y(e)) {
		s.$search_engine = e;
		var n = r ? nn(r.referrer, i) : "";
		n.length && (s.ph_keyword = n);
	}
	return s;
}
function mn() {
	return navigator.language || navigator.userLanguage;
}
var bn = "$direct";
function yn() {
	return (null == r ? void 0 : r.referrer) || bn;
}
function wn(t, e, i) {
	void 0 === i && (i = !1);
	var r = t ? [...dn, ...e || []] : [];
	var n = i ? me(null == s ? void 0 : s.href) : null == s ? void 0 : s.href;
	var o = null == n ? void 0 : n.substring(0, 1e3);
	return {
		r: yn().substring(0, 1e3),
		u: o ? on(o, r, cn) : void 0
	};
}
function En(t, e) {
	var i;
	void 0 === e && (e = !1);
	var r = t.r;
	var s = t.u;
	var n = e ? me(s) : s;
	var o = {
		$referrer: r,
		$referring_domain: null == r ? void 0 : r == bn ? bn : null == (i = sn(r)) ? void 0 : i.host
	};
	if (n) {
		o.$current_url = n;
		var a = sn(n);
		o.$host = null == a ? void 0 : a.host, o.$pathname = null == a ? void 0 : a.pathname;
		Or(o, _n(n));
	}
	if (r) Or(o, gn(r));
	return o;
}
function xn() {
	try {
		return Intl.DateTimeFormat().resolvedOptions().timeZone;
	} catch (t) {
		return;
	}
}
function Sn() {
	try {
		return (/* @__PURE__ */ new Date()).getTimezoneOffset();
	} catch (t) {
		return;
	}
}
var kn = {
	flags: rr,
	surveys: Qi
};
var Tn = [
	"cookie",
	"localstorage",
	"localstorage+cookie",
	"sessionstorage",
	"memory"
];
var $n = "main";
var Rn = class {
	constructor(e, i, r) {
		if (void 0 === r && (r = !0), this.Je = {}, this.Ke = !1, this.Ye = !1, this.Se = e, this.Xe = r, this.props = {}, this.tr = !1, this.er = ((t) => {
			var e = "";
			return t.token && (e = t.token.replace(/\+/g, "PL").replace(/\//g, "SL").replace(/=/g, "EQ")), t.persistence_name ? "ph_" + t.persistence_name : "ph_" + e + "_posthog";
		})(e), this.qe = this.rr(e), this.Ye = this.ir(e), this.load(), e.debug && fi.info("Persistence loaded", e.persistence, _({}, this.props)), this.update_config(e, e, i), this.save(), t) {
			var s = () => this.flush();
			Nr(t, "beforeunload", s, { capture: !1 }), Nr(t, "pagehide", s, { capture: !1 });
		}
	}
	nr() {
		var t;
		var e = null == (t = this.Se) ? void 0 : t.persistence_save_debounce_ms;
		return X(e) && e > 0 ? e : 0;
	}
	isDisabled() {
		return !!this.sr;
	}
	rr(e) {
		-1 === Tn.indexOf(e.persistence.toLowerCase()) && (fi.critical("Unknown persistence type " + e.persistence + "; falling back to localStorage+cookie"), e.persistence = "localStorage+cookie");
		var i;
		var r = function(e, i) {
			void 0 === e && (e = []), void 0 === i && (i = !1);
			var r = [...Qr, ...e];
			return _({}, Yr, {
				D(t) {
					try {
						var e = {};
						try {
							e = Jr.D(t) || {};
						} catch (t) {}
						var r;
						var s = JSON.parse(Yr.A(t) || "{}");
						if (i) {
							var n = {};
							for (var o in e) {
								var a = e[o];
								Y(a) || "" === a || (n[o] = a);
							}
							r = Or(s, n);
						} else r = Or(e, s);
						return Yr.q(t, r), r;
					} catch (t) {}
					return null;
				},
				q(t, e, i, s, n, o) {
					var a = Yr.q(t, e, void 0, void 0, o);
					try {
						var l = {};
						r.forEach(((t) => {
							e[t] && (l[t] = e[t]);
						})), Object.keys(l).length && Jr.q(t, l, i, s, n, o);
					} catch (t) {
						Yr.F(t);
					}
					return a;
				},
				P(e, i) {
					try {
						t?.localStorage.removeItem(e), Jr.P(e, i);
					} catch (t) {
						Yr.F(t);
					}
				}
			});
		}(e.cookie_persisted_properties || [], e.__preview_cookie_wins_on_conflict || !1);
		var s = !1;
		var n = e.persistence.toLowerCase();
		return "localstorage" === n && Yr.N() ? (i = Yr, s = !0) : "localstorage+cookie" === n && r.N() ? (i = r, s = !0) : "sessionstorage" === n && es.N() ? i = es : "memory" === n ? i = Zr : "cookie" === n ? i = Jr : r.N() ? (i = r, s = !0) : i = Jr, this.Ke = s, i;
	}
	ar(t) {
		return this.er + "__" + t;
	}
	ir(t) {
		return this.Ke && !!t.split_storage;
	}
	lr(t) {
		var e = null != t ? t : this.Se.feature_flag_cache_ttl_ms;
		if (!e || 0 >= e) return !1;
		var i = this.props[rr];
		return !i || "number" != typeof i || Date.now() - i > e;
	}
	properties() {
		var t = {};
		return Pr(this.props, ((e, i) => {
			var r = rn(i);
			if ("derived" === (null == r ? void 0 : r.exposure)) {
				if (null != r.shouldSkipFromEventProperties && r.shouldSkipFromEventProperties(e, i === ji ? () => this.lr() : () => !1)) return;
				r.transformToEventProperties && Or(t, r.transformToEventProperties(e));
			} else if (!r || "event" === r.exposure) {
				if (null != r && null != r.shouldSkipFromEventProperties && r.shouldSkipFromEventProperties(e, (() => !1))) return;
				t[i] = e;
			}
		})), t;
	}
	load() {
		if (!this.sr) {
			var t = this.qe.D(this.er);
			t && (this.props = Or({}, t)), this.Ye && this.ur();
		}
	}
	ur() {
		for (var t of Zs) {
			var e = Yr.D(this.ar(t));
			if (e && !G(e)) {
				var i = this.hr(t);
				i.persisted = !0, this.dr(t) || (i.fingerprint = this.cr(e, t)), this.vr(t, e) || Or(this.props, e);
			}
		}
	}
	dr(t) {
		return Object.keys(this.props).some(((e) => {
			var i;
			return (null == (i = rn(e)) ? void 0 : i.storageGroup) === t;
		}));
	}
	vr(t, e) {
		var i = kn[t];
		if (!i) return !1;
		var r = e[i];
		var s = this.props[i];
		return X(r) && X(s) && s > r;
	}
	refreshKey(t) {
		var e;
		if (!this.sr) {
			var i = this.Ye ? null == (e = rn(t)) ? void 0 : e.storageGroup : void 0;
			var r = i ? Yr.D(this.ar(i)) : this.qe.D(this.er);
			if (r && t in r) this.pr(t, r[t]);
			else {
				if (i) {
					var s = this.qe.D(this.er);
					if (s && t in s) return void this.pr(t, s[t]);
				}
				this.gr(t);
			}
		}
	}
	save() {
		if (!this.sr) {
			var t = this.nr();
			t > 0 ? W(this.mr) && (this.mr = setTimeout((() => {
				this.mr = void 0, this.yr();
			}), t)) : this.yr();
		}
	}
	flush() {
		W(this.mr) || (clearTimeout(this.mr), this.mr = void 0, this.yr());
	}
	yr() {
		this.sr || (this.Ye ? this.br() : this._r(this.qe, this.er, this.props, $n));
	}
	br() {
		var t = this.wr();
		var e = t.main;
		var i = t.groups;
		for (var r of (this._r(this.qe, this.er, e, $n), Zs)) {
			var s;
			var n = i[r];
			(!G(n) || null != (s = this.Je[r]) && s.persisted) && this._r(Yr, this.ar(r), n, r);
		}
	}
	wr() {
		var t = {};
		var e = {};
		for (var i of Zs) e[i] = {};
		return Pr(this.props, ((i, r) => {
			var s;
			var n = null == (s = rn(r)) ? void 0 : s.storageGroup;
			n ? e[n][r] = i : t[r] = i;
		})), {
			main: t,
			groups: e
		};
	}
	cr(t, e) {
		if (e === $n) return JSON.stringify(t) + "|" + this.kr + "|" + this.Sr + "|" + this.Cr;
		var i = {};
		return Pr(t, ((t, e) => {
			var r;
			i[e] = null != (r = rn(e)) && r.volatile ? "__volatile__" : t;
		})), JSON.stringify(i);
	}
	_r(t, e, i, r) {
		var s = this.hr(r);
		if (r === $n || s.dirty || W(s.fingerprint)) {
			var n;
			try {
				if ((n = this.cr(i, r)) === s.fingerprint) return void (s.dirty = !1);
			} catch (t) {
				n = void 0;
			}
			t.q(e, i, this.kr, this.Sr, this.Cr, this.Se.debug) ? (s.dirty = !1, r !== $n && (s.persisted = !0), W(n) || (s.fingerprint = n)) : this.Se.debug && fi.warn("failed to persist storage entry \"" + e + "\"; will retry on next save");
		}
	}
	remove(t) {
		var e = (void 0 === t ? {} : t).keepGroupEntries;
		var i = void 0 !== e && e;
		if (W(this.mr) || (clearTimeout(this.mr), this.mr = void 0), this.qe.P(this.er, !1), this.qe.P(this.er, !0), !i && this.Xe) for (var r of Zs) Yr.P(this.ar(r));
		i ? delete this.Je[$n] : this.Je = {};
	}
	clear() {
		this.remove(), this.props = {};
	}
	register_once(t, e, i) {
		if (V(t)) {
			W(e) && (e = "None"), this.kr = W(i) ? this.Ir : i;
			var r = !1;
			if (Pr(t, ((t, i) => {
				this.props.hasOwnProperty(i) && this.props[i] !== e || (this.pr(i, t), r = !0);
			})), r) return this.save(), !0;
		}
		return !1;
	}
	register(t, e) {
		if (V(t)) {
			this.kr = W(e) ? this.Ir : e;
			var i = !1;
			if (Pr(t, ((e, r) => {
				t.hasOwnProperty(r) && this.props[r] !== e && (this.pr(r, e), i = !0);
			})), i) return this.save(), !0;
		}
		return !1;
	}
	unregister(t) {
		t in this.props && (this.gr(t), this.save());
	}
	update_campaign_params() {
		if (!this.tr) {
			var t = pn(this.Se.custom_campaign_params, this.Se.mask_personal_data_properties, this.Se.custom_personal_data_properties);
			G(Ar(t)) || this.register(t), this.tr = !0;
		}
	}
	update_search_keyword() {
		var t;
		this.register((t = null == r ? void 0 : r.referrer) ? gn(t) : {});
	}
	update_referrer_info() {
		var t;
		this.register_once({
			$referrer: yn(),
			$referring_domain: null != r && r.referrer && (null == (t = sn(r.referrer)) ? void 0 : t.host) || bn
		}, void 0);
	}
	set_initial_person_info() {
		this.props[ar] || this.props[lr] || this.register_once({ [ur]: wn(this.Se.mask_personal_data_properties, this.Se.custom_personal_data_properties, this.Se.disable_capture_url_hashes) }, void 0);
	}
	get_initial_props() {
		var t = {};
		Pr([lr, ar], ((e) => {
			var i = this.props[e];
			i && Pr(i, (function(e, i) {
				t["$initial_" + U(i)] = e;
			}));
		}));
		var e = this.props[ur];
		if (e) Or(t, function(t, e) {
			void 0 === e && (e = !1);
			var i = En(t, e);
			var r = {};
			return Pr(i, (function(t, e) {
				r["$initial_" + U(e)] = t;
			})), r;
		}(e, this.Se.disable_capture_url_hashes));
		return t;
	}
	safe_merge(t) {
		return Pr(this.props, (function(e, i) {
			i in t || (t[i] = e);
		})), t;
	}
	update_config(t, e, i) {
		this.Ir = this.kr = t.cookie_expiration, this.set_disabled(t.disable_persistence || !!i), this.set_cross_subdomain(t.cross_subdomain_cookie), this.set_secure(t.secure_cookie);
		var r = t.persistence !== e.persistence || !((t, e) => {
			if (t.length !== e.length) return !1;
			var i = [...t].sort();
			var r = [...e].sort();
			return i.every(((t, e) => t === r[e]));
		})(t.cookie_persisted_properties || [], e.cookie_persisted_properties || []);
		var s = r ? this.rr(t) : this.qe;
		var n = this.ir(t);
		if (r || n !== this.Ye) {
			var o = this.props;
			this.clear(), this.qe = s, this.Ye = n, this.props = o, this.save();
		}
	}
	set_disabled(t) {
		this.sr = t, this.sr ? this.remove() : this.save();
	}
	set_cross_subdomain(t) {
		t !== this.Sr && (this.Sr = t, this.remove({ keepGroupEntries: !0 }), this.save());
	}
	set_secure(t) {
		t !== this.Cr && (this.Cr = t, this.remove({ keepGroupEntries: !0 }), this.save());
	}
	set_event_timer(t, e) {
		var i = this.props[Ei] || {};
		i[t] = e, this.pr(Ei, i), this.save();
	}
	remove_event_timer(t) {
		var e = this.props[Ei] || {};
		var i = e[t];
		return W(i) || (delete e[t], this.pr(Ei, e), this.save()), i;
	}
	get_property(t) {
		return this.props[t];
	}
	set_property(t, e) {
		this.pr(t, e), this.save();
	}
	pr(t, e) {
		var i;
		this.props[t] = e, null != (i = rn(t)) && i.volatile || this.Tr(t);
	}
	gr(t) {
		delete this.props[t], this.Tr(t);
	}
	Tr(t) {
		var e;
		var i = null == (e = rn(t)) ? void 0 : e.storageGroup;
		i && (this.hr(i).dirty = !0);
	}
	hr(t) {
		return this.Je[t] || (this.Je[t] = {});
	}
};
var Pn = {
	Activation: "events",
	Cancellation: "cancelEvents"
};
var Mn = {
	Popover: "popover",
	API: "api",
	Widget: "widget",
	ExternalSurvey: "external_survey"
};
var Nn = {
	SHOWN: "survey shown",
	DISMISSED: "survey dismissed",
	SENT: "survey sent",
	ABANDONED: "survey abandoned"
};
var Un = {
	SURVEY_ID: "$survey_id",
	SURVEY_NAME: "$survey_name",
	SURVEY_RESPONSE: "$survey_response",
	SURVEY_ITERATION: "$survey_iteration",
	SURVEY_ITERATION_START_DATE: "$survey_iteration_start_date",
	SURVEY_PARTIALLY_COMPLETED: "$survey_partially_completed",
	SURVEY_SUBMISSION_ID: "$survey_submission_id",
	SURVEY_QUESTIONS: "$survey_questions",
	SURVEY_COMPLETED: "$survey_completed",
	PRODUCT_TOUR_ID: "$product_tour_id",
	SURVEY_LAST_SEEN_DATE: "$survey_last_seen_date",
	SURVEY_LANGUAGE: "$survey_language"
};
var Ln = {
	Popover: "popover",
	Inline: "inline"
};
var Bn = {
	SHOWN: "product tour shown",
	DISMISSED: "product tour dismissed",
	COMPLETED: "product tour completed",
	STEP_SHOWN: "product tour step shown",
	STEP_COMPLETED: "product tour step completed",
	BUTTON_CLICKED: "product tour button clicked",
	STEP_SELECTOR_FAILED: "product tour step selector failed",
	BANNER_CONTAINER_SELECTOR_FAILED: "product tour banner container selector failed",
	BANNER_ACTION_CLICKED: "product tour banner action clicked"
};
var zn = {
	TOUR_ID: "$product_tour_id",
	TOUR_NAME: "$product_tour_name",
	TOUR_ITERATION: "$product_tour_iteration",
	TOUR_RENDER_REASON: "$product_tour_render_reason",
	TOUR_STEP_ID: "$product_tour_step_id",
	TOUR_STEP_ORDER: "$product_tour_step_order",
	TOUR_STEP_TYPE: "$product_tour_step_type",
	TOUR_DISMISS_REASON: "$product_tour_dismiss_reason",
	TOUR_BUTTON_TEXT: "$product_tour_button_text",
	TOUR_BUTTON_ACTION: "$product_tour_button_action",
	TOUR_BUTTON_LINK: "$product_tour_button_link",
	TOUR_BUTTON_TOUR_ID: "$product_tour_button_tour_id",
	TOUR_STEPS_COUNT: "$product_tour_steps_count",
	TOUR_STEP_SELECTOR: "$product_tour_step_selector",
	TOUR_STEP_SELECTOR_FOUND: "$product_tour_step_selector_found",
	TOUR_STEP_ELEMENT_TAG: "$product_tour_step_element_tag",
	TOUR_STEP_ELEMENT_ID: "$product_tour_step_element_id",
	TOUR_STEP_ELEMENT_CLASSES: "$product_tour_step_element_classes",
	TOUR_STEP_ELEMENT_TEXT: "$product_tour_step_element_text",
	TOUR_ERROR: "$product_tour_error",
	TOUR_MATCHES_COUNT: "$product_tour_matches_count",
	TOUR_FAILURE_PHASE: "$product_tour_failure_phase",
	TOUR_WAITED_FOR_ELEMENT: "$product_tour_waited_for_element",
	TOUR_WAIT_DURATION_MS: "$product_tour_wait_duration_ms",
	TOUR_BANNER_SELECTOR: "$product_tour_banner_selector",
	TOUR_LINKED_SURVEY_ID: "$product_tour_linked_survey_id",
	USE_MANUAL_SELECTOR: "$use_manual_selector",
	INFERENCE_DATA_PRESENT: "$inference_data_present",
	TOUR_LAST_SEEN_DATE: "$product_tour_last_seen_date",
	TOUR_TYPE: "$product_tour_type"
};
var Hn = pi("[RateLimiter]");
var qn = class {
	constructor(t) {
		this.serverLimits = {}, this.lastEventRateLimited = !1, this.checkForLimiting = (t) => {
			var e = t.text;
			if (e && e.length) try {
				(JSON.parse(e).quota_limited || []).forEach(((t) => {
					Hn.info((t || "events") + " is quota limited."), this.serverLimits[t] = (/* @__PURE__ */ new Date()).getTime() + 6e4;
				}));
			} catch (t) {
				Hn.warn("could not rate limit - continuing. Error: \"" + (null == t ? void 0 : t.message) + "\"", { text: e });
				return;
			}
		}, this.instance = t, this.lastEventRateLimited = this.clientRateLimitContext(!0).isRateLimited;
	}
	get captureEventsPerSecond() {
		var t;
		return (null == (t = this.instance.config.rate_limiting) ? void 0 : t.events_per_second) || 10;
	}
	get captureEventsBurstLimit() {
		var t;
		return Math.max((null == (t = this.instance.config.rate_limiting) ? void 0 : t.events_burst_limit) || 10 * this.captureEventsPerSecond, this.captureEventsPerSecond);
	}
	clientRateLimitContext(t) {
		var e;
		var i;
		var r;
		void 0 === t && (t = !1);
		var s = this.captureEventsBurstLimit;
		var n = this.captureEventsPerSecond;
		var o = (/* @__PURE__ */ new Date()).getTime();
		var a = null !== (e = null == (i = this.instance.persistence) ? void 0 : i.get_property(or)) && void 0 !== e ? e : {
			tokens: s,
			last: o
		};
		a.tokens += (o - a.last) / 1e3 * n, a.last = o, a.tokens > s && (a.tokens = s);
		var l = 1 > a.tokens;
		return l || t || (a.tokens = Math.max(0, a.tokens - 1)), !l || this.lastEventRateLimited || t || this.instance.capture("$$client_ingestion_warning", { $$client_ingestion_warning_message: "posthog-js client rate limited. Config is set to " + n + " events per second and " + s + " events burst limit." }, { skip_client_rate_limiting: !0 }), this.lastEventRateLimited = l, null == (r = this.instance.persistence) || r.set_property(or, a), {
			isRateLimited: l,
			remainingTokens: a.tokens
		};
	}
	isServerRateLimited(t) {
		var e = this.serverLimits[t || "events"] || !1;
		return !1 !== e && (/* @__PURE__ */ new Date()).getTime() < e;
	}
};
var Vn = pi("[RemoteConfig]");
var Gn = class {
	constructor(t) {
		this._instance = t;
	}
	get remoteConfig() {
		var t;
		return null == (t = h._POSTHOG_REMOTE_CONFIG) || null == (t = t[this._instance.config.token]) ? void 0 : t.config;
	}
	Mr(t) {
		var e;
		var i;
		null != (e = h.__PosthogExtensions__) && e.loadExternalDependency ? null == (i = h.__PosthogExtensions__) || null == i.loadExternalDependency || i.loadExternalDependency(this._instance, "remote-config", (() => t(this.remoteConfig))) : t();
	}
	Er(t) {
		this._instance._send_request({
			method: "GET",
			url: this._instance.requestRouter.endpointFor("assets", "/array/" + this._instance.config.token + "/config"),
			callback(e) {
				t(e.json);
			}
		});
	}
	load() {
		try {
			if (this.remoteConfig) return Vn.info("Using preloaded remote config", this.remoteConfig), this.Rr(this.remoteConfig), void this.Pr();
			if (this._instance.Or()) return void Vn.warn("Remote config is disabled. Falling back to local config.");
			this.Mr(((t) => {
				if (!t) return Vn.info("No config found after loading remote JS config. Falling back to JSON."), void this.Er(((t) => {
					this.Rr(t), this.Pr();
				}));
				this.Rr(t), this.Pr();
			}));
		} catch (t) {
			Vn.error("Error loading remote config", t);
		}
	}
	stop() {
		this.Fr && (clearInterval(this.Fr), this.Fr = void 0);
	}
	refresh() {
		!this._instance.Or() && r && "hidden" !== r.visibilityState && this._instance.reloadFeatureFlags();
	}
	Pr() {
		var t;
		if (!this.Fr) {
			var e = null !== (t = this._instance.config.remote_config_refresh_interval_ms) && void 0 !== t ? t : 3e5;
			0 !== e && (this.Fr = setInterval((() => {
				this.refresh();
			}), e));
		}
	}
	Rr(t) {
		var e;
		t || Vn.error("Failed to fetch remote config from PostHog."), this._instance.Rr(null != t ? t : {}), !1 !== (null == t ? void 0 : t.hasFeatureFlags) && (this._instance.config.advanced_disable_feature_flags_on_first_load || null == (e = this._instance.featureFlags) || e.ensureFlagsLoaded());
	}
};
var Jn = {
	GZipJS: "gzip-js",
	Base64: "base64"
};
var Kn = Uint8Array;
var Yn = Uint16Array;
var Qn = Uint32Array;
var Xn = new Kn([
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	1,
	1,
	1,
	1,
	2,
	2,
	2,
	2,
	3,
	3,
	3,
	3,
	4,
	4,
	4,
	4,
	5,
	5,
	5,
	5,
	0,
	0,
	0,
	0
]);
var Zn = new Kn([
	0,
	0,
	0,
	0,
	1,
	1,
	2,
	2,
	3,
	3,
	4,
	4,
	5,
	5,
	6,
	6,
	7,
	7,
	8,
	8,
	9,
	9,
	10,
	10,
	11,
	11,
	12,
	12,
	13,
	13,
	0,
	0
]);
var to = new Kn([
	16,
	17,
	18,
	0,
	8,
	7,
	9,
	6,
	10,
	5,
	11,
	4,
	12,
	3,
	13,
	2,
	14,
	1,
	15
]);
var eo = function(t, e) {
	for (var i = new Yn(31), r = 0; 31 > r; ++r) i[r] = e += 1 << t[r - 1];
	var s = new Qn(i[30]);
	for (r = 1; 30 > r; ++r) for (var n = i[r]; i[r + 1] > n; ++n) s[n] = n - i[r] << 5 | r;
	return [i, s];
};
var io = eo(Xn, 2);
var ro = io[1];
io[0][28] = 258, ro[258] = 28;
for (var so = eo(Zn, 0)[1], no = new Yn(32768), oo = 0; 32768 > oo; ++oo) {
	var ao = (43690 & oo) >>> 1 | (21845 & oo) << 1;
	no[oo] = ((65280 & (ao = (61680 & (ao = (52428 & ao) >>> 2 | (13107 & ao) << 2)) >>> 4 | (3855 & ao) << 4)) >>> 8 | (255 & ao) << 8) >>> 1;
}
var lo = function(t, e, i) {
	for (var r = t.length, s = 0, n = new Yn(e); r > s; ++s) ++n[t[s] - 1];
	var o;
	var a = new Yn(e);
	for (s = 0; e > s; ++s) a[s] = a[s - 1] + n[s - 1] << 1;
	if (i) {
		o = new Yn(1 << e);
		var l = 15 - e;
		for (s = 0; r > s; ++s) if (t[s]) for (var u = s << 4 | t[s], h = e - t[s], d = a[t[s] - 1]++ << h, v = d | (1 << h) - 1; v >= d; ++d) o[no[d] >>> l] = u;
	} else for (o = new Yn(r), s = 0; r > s; ++s) o[s] = no[a[t[s] - 1]++] >>> 15 - t[s];
	return o;
};
var uo = new Kn(288);
for (oo = 0; 144 > oo; ++oo) uo[oo] = 8;
for (oo = 144; 256 > oo; ++oo) uo[oo] = 9;
for (oo = 256; 280 > oo; ++oo) uo[oo] = 7;
for (oo = 280; 288 > oo; ++oo) uo[oo] = 8;
var ho = new Kn(32);
for (oo = 0; 32 > oo; ++oo) ho[oo] = 5;
var vo = lo(uo, 9, 0);
var co = lo(ho, 5, 0);
var fo = function(t) {
	return (t / 8 >> 0) + (7 & t && 1);
};
var po = function(t, e, i) {
	(null == i || i > t.length) && (i = t.length);
	var r = new (t instanceof Yn ? Yn : t instanceof Qn ? Qn : Kn)(i - e);
	return r.set(t.subarray(e, i)), r;
};
var _o = function(t, e, i) {
	var r = e / 8 >> 0;
	t[r] |= i <<= 7 & e, t[r + 1] |= i >>> 8;
};
var go = function(t, e, i) {
	var r = e / 8 >> 0;
	t[r] |= i <<= 7 & e, t[r + 1] |= i >>> 8, t[r + 2] |= i >>> 16;
};
var mo = function(t, e) {
	for (var i = [], r = 0; t.length > r; ++r) t[r] && i.push({
		s: r,
		f: t[r]
	});
	var s = i.length;
	var n = i.slice();
	if (!s) return [new Kn(0), 0];
	if (1 == s) {
		var o = new Kn(i[0].s + 1);
		return o[i[0].s] = 1, [o, 1];
	}
	i.sort((function(t, e) {
		return t.f - e.f;
	})), i.push({
		s: -1,
		f: 25001
	});
	var a = i[0];
	var l = i[1];
	var u = 0;
	var h = 1;
	var d = 2;
	for (i[0] = {
		s: -1,
		f: a.f + l.f,
		l: a,
		r: l
	}; h != s - 1;) a = i[i[d].f > i[u].f ? u++ : d++], l = i[u != h && i[d].f > i[u].f ? u++ : d++], i[h++] = {
		s: -1,
		f: a.f + l.f,
		l: a,
		r: l
	};
	var v = n[0].s;
	for (r = 1; s > r; ++r) n[r].s > v && (v = n[r].s);
	var c = new Yn(v + 1);
	var f = bo(i[h - 1], c, 0);
	if (f > e) {
		r = 0;
		var p = 0;
		var _ = f - e;
		var g = 1 << _;
		for (n.sort((function(t, e) {
			return c[e.s] - c[t.s] || t.f - e.f;
		})); s > r; ++r) {
			var m = n[r].s;
			if (e >= c[m]) break;
			p += g - (1 << f - c[m]), c[m] = e;
		}
		for (p >>>= _; p > 0;) {
			var b = n[r].s;
			e > c[b] ? p -= 1 << e - c[b]++ - 1 : ++r;
		}
		for (; r >= 0 && p; --r) {
			var y = n[r].s;
			c[y] == e && (--c[y], ++p);
		}
		f = e;
	}
	return [new Kn(c), f];
};
var bo = function(t, e, i) {
	return -1 == t.s ? Math.max(bo(t.l, e, i + 1), bo(t.r, e, i + 1)) : e[t.s] = i;
};
var yo = function(t) {
	for (var e = t.length; e && !t[--e];);
	for (var i = new Yn(++e), r = 0, s = t[0], n = 1, o = function(t) {
		i[r++] = t;
	}, a = 1; e >= a; ++a) if (t[a] == s && a != e) ++n;
	else {
		if (!s && n > 2) {
			for (; n > 138; n -= 138) o(32754);
			n > 2 && (o(n > 10 ? n - 11 << 5 | 28690 : n - 3 << 5 | 12305), n = 0);
		} else if (n > 3) {
			for (o(s), --n; n > 6; n -= 6) o(8304);
			n > 2 && (o(n - 3 << 5 | 8208), n = 0);
		}
		for (; n--;) o(s);
		n = 1, s = t[a];
	}
	return [i.subarray(0, r), e];
};
var wo = function(t, e) {
	for (var i = 0, r = 0; e.length > r; ++r) i += t[r] * e[r];
	return i;
};
var Eo = function(t, e, i) {
	var r = i.length;
	var s = fo(e + 2);
	t[s] = 255 & r, t[s + 1] = r >>> 8, t[s + 2] = 255 ^ t[s], t[s + 3] = 255 ^ t[s + 1];
	for (var n = 0; r > n; ++n) t[s + n + 4] = i[n];
	return 8 * (s + 4 + r);
};
var xo = function(t, e, i, r, s, n, o, a, l, u, h) {
	_o(e, h++, i), ++s[256];
	for (var d = mo(s, 15), v = d[0], c = d[1], f = mo(n, 15), p = f[0], _ = f[1], g = yo(v), m = g[0], b = g[1], y = yo(p), w = y[0], E = y[1], x = new Yn(19), S = 0; m.length > S; ++S) x[31 & m[S]]++;
	for (S = 0; w.length > S; ++S) x[31 & w[S]]++;
	for (var k = mo(x, 7), T = k[0], R = k[1], P = 19; P > 4 && !T[to[P - 1]]; --P);
	var O;
	var I;
	var C;
	var M;
	var A = u + 5 << 3;
	var F = wo(s, uo) + wo(n, ho) + o;
	var D = wo(s, v) + wo(n, p) + o + 14 + 3 * P + wo(x, T) + (2 * x[16] + 3 * x[17] + 7 * x[18]);
	if (F >= A && D >= A) return Eo(e, h, t.subarray(l, l + u));
	if (_o(e, h, 1 + (F > D)), h += 2, F > D) {
		O = lo(v, c, 0), I = v, C = lo(p, _, 0), M = p;
		var N = lo(T, R, 0);
		for (_o(e, h, b - 257), _o(e, h + 5, E - 1), _o(e, h + 10, P - 4), h += 14, S = 0; P > S; ++S) _o(e, h + 3 * S, T[to[S]]);
		h += 3 * P;
		for (var U = [m, w], L = 0; 2 > L; ++L) {
			var j = U[L];
			for (S = 0; j.length > S; ++S) _o(e, h, N[B = 31 & j[S]]), h += T[B], B > 15 && (_o(e, h, j[S] >>> 5 & 127), h += j[S] >>> 12);
		}
	} else O = vo, I = uo, C = co, M = ho;
	for (S = 0; a > S; ++S) if (r[S] > 255) {
		var B;
		go(e, h, O[257 + (B = r[S] >>> 18 & 31)]), h += I[B + 257], B > 7 && (_o(e, h, r[S] >>> 23 & 31), h += Xn[B]);
		var z = 31 & r[S];
		go(e, h, C[z]), h += M[z], z > 3 && (go(e, h, r[S] >>> 5 & 8191), h += Zn[z]);
	} else go(e, h, O[r[S]]), h += I[r[S]];
	return go(e, h, O[256]), h + I[256];
};
var So = new Qn([
	65540,
	131080,
	131088,
	131104,
	262176,
	1048704,
	1048832,
	2114560,
	2117632
]);
var ko = function() {
	for (var t = new Qn(256), e = 0; 256 > e; ++e) {
		for (var i = e, r = 9; --r;) i = (1 & i && 3988292384) ^ i >>> 1;
		t[e] = i;
	}
	return t;
}();
var To = function(t, e, i) {
	for (; i; ++e) t[e] = i, i >>>= 8;
};
function $o(t, e) {
	void 0 === e && (e = {});
	var i = function() {
		var t = 4294967295;
		return {
			p(e) {
				for (var i = t, r = 0; e.length > r; ++r) i = ko[255 & i ^ e[r]] ^ i >>> 8;
				t = i;
			},
			d() {
				return 4294967295 ^ t;
			}
		};
	}();
	var r = t.length;
	i.p(t);
	var s;
	var n;
	var o;
	var a;
	var l;
	var u = (a = 10 + ((s = e).filename && s.filename.length + 1 || 0), l = 8, function(t, e, i, r, s, n) {
		var o = t.length;
		var a = new Kn(r + o + 5 * (1 + Math.floor(o / 7e3)) + s);
		var l = a.subarray(r, a.length - s);
		var u = 0;
		if (!e || 8 > o) for (var h = 0; o >= h; h += 65535) {
			var d = h + 65535;
			o > d ? u = Eo(l, u, t.subarray(h, d)) : (l[h] = !0, u = Eo(l, u, t.subarray(h, o)));
		}
		else {
			for (var v = So[e - 1], c = v >>> 13, f = 8191 & v, p = (1 << i) - 1, _ = new Yn(32768), g = new Yn(p + 1), m = Math.ceil(i / 3), b = 2 * m, y = function(e) {
				return (t[e] ^ t[e + 1] << m ^ t[e + 2] << b) & p;
			}, w = new Qn(25e3), E = new Yn(288), x = new Yn(32), S = 0, k = 0, T = (h = 0, 0), R = 0, P = 0; o > h; ++h) {
				var O = y(h);
				var I = 32767 & h;
				var C = g[O];
				if (_[I] = C, g[O] = I, h >= R) {
					var M = o - h;
					if ((S > 7e3 || T > 24576) && M > 423) {
						u = xo(t, l, 0, w, E, x, k, T, P, h - P, u), T = S = k = 0, P = h;
						for (var A = 0; 286 > A; ++A) E[A] = 0;
						for (A = 0; 30 > A; ++A) x[A] = 0;
					}
					var F = 2;
					var D = 0;
					var N = f;
					var U = I - C & 32767;
					if (M > 2 && O == y(h - U)) for (var L = Math.min(c, M) - 1, j = Math.min(32767, h), B = Math.min(258, M); j >= U && --N && I != C;) {
						if (t[h + F] == t[h + F - U]) {
							for (var z = 0; B > z && t[h + z] == t[h + z - U]; ++z);
							if (z > F) {
								if (F = z, D = U, z > L) break;
								var H = Math.min(U, z - 2);
								var q = 0;
								for (A = 0; H > A; ++A) {
									var V = h - U + A + 32768 & 32767;
									var G = V - _[V] + 32768 & 32767;
									G > q && (q = G, C = V);
								}
							}
						}
						U += (I = C) - (C = _[I]) + 32768 & 32767;
					}
					if (D) {
						w[T++] = 268435456 | ro[F] << 18 | so[D];
						var W = 31 & ro[F];
						var J = 31 & so[D];
						k += Xn[W] + Zn[J], ++E[257 + W], ++x[J], R = h + F, ++S;
					} else w[T++] = t[h], ++E[t[h]];
				}
			}
			u = xo(t, l, !0, w, E, x, k, T, P, h - P, u);
		}
		return po(a, 0, r + fo(u) + s);
	}(n = t, null == (o = e).level ? 6 : o.level, null == o.mem ? Math.ceil(1.5 * Math.max(8, Math.min(13, Math.log(n.length)))) : 12 + o.mem, a, l));
	var h = u.length;
	return function(t, e) {
		var i = e.filename;
		if (t[0] = 31, t[1] = 139, t[2] = 8, t[8] = 2 > e.level ? 4 : 9 == e.level ? 2 : 0, t[9] = 3, 0 != e.mtime && To(t, 4, Math.floor(new Date(e.mtime || Date.now()) / 1e3)), i) {
			t[3] = 8;
			for (var r = 0; i.length >= r; ++r) t[r + 10] = i.charCodeAt(r);
		}
	}(u, e), To(u, h - 8, i.d()), To(u, h - 4, r), u;
}
var Ro = !!o || !!n;
var Po = "text/plain";
var Oo = !1;
var Io = (t, e) => {
	var i = t.split("#");
	var r = i[1];
	var s = i[0].split("?");
	var n = s[0];
	var o = s[1];
	if (!o) return t;
	var a = o.split("&").filter(((t) => t.split("=")[0] !== e)).join("&");
	return n + (a ? "?" + a : "") + (r ? "#" + r : "");
};
var Co = function(t, e, i) {
	var r;
	void 0 === i && (i = !0);
	var s = t.split("?");
	var n = s[0];
	var o = s[1];
	var a = _({}, e);
	var l = null !== (r = null == o ? void 0 : o.split("&").map(((t) => {
		var e;
		var r = t.split("=");
		var s = r[0];
		var n = i && null !== (e = a[s]) && void 0 !== e ? e : r[1];
		return delete a[s], s + "=" + n;
	}))) && void 0 !== r ? r : [];
	var u = function(t, e) {
		var i;
		var r;
		void 0 === e && (e = "&");
		var s = [];
		return Pr(t, (function(t, e) {
			W(t) || W(e) || "undefined" === e || (i = encodeURIComponent(((t) => t instanceof File)(t) ? t.name : t.toString()), r = encodeURIComponent(e), s[s.length] = r + "=" + i);
		})), s.join(e);
	}(a);
	return u && l.push(u), n + "?" + l.join("&");
};
var Mo = (t, e) => {
	try {
		return JSON.stringify(t, ((t, e) => "bigint" == typeof e ? e.toString() : e), e);
	} catch (e) {
		return L(t);
	}
};
var Ao = (t) => {
	if (t.Ae) return t.Ae;
	var e = t.data;
	var i = t.compression;
	if (e) {
		if (i === Jn.GZipJS) {
			var r = $o(function(t, e) {
				var i = t.length;
				if ("undefined" != typeof TextEncoder) return new TextEncoder().encode(t);
				for (var r = new Kn(t.length + (t.length >>> 1)), s = 0, n = function(t) {
					r[s++] = t;
				}, o = 0; i > o; ++o) {
					if (s + 5 > r.length) {
						var a = new Kn(s + 8 + (i - o << 1));
						a.set(r), r = a;
					}
					var l = t.charCodeAt(o);
					128 > l ? n(l) : 2048 > l ? (n(192 | l >>> 6), n(128 | 63 & l)) : l > 55295 && 57344 > l ? (n(240 | (l = 65536 + (1047552 & l) | 1023 & t.charCodeAt(++o)) >>> 18), n(128 | l >>> 12 & 63), n(128 | l >>> 6 & 63), n(128 | 63 & l)) : (n(224 | l >>> 12), n(128 | l >>> 6 & 63), n(128 | 63 & l));
				}
				return po(r, 0, s);
			}(Mo(e)), { mtime: 0 });
			return {
				contentType: Po,
				body: r.buffer.slice(r.byteOffset, r.byteOffset + r.byteLength),
				estimatedSize: r.byteLength
			};
		}
		if (i === Jn.Base64) {
			var n = ((t) => "data=" + encodeURIComponent("string" == typeof t ? t : Mo(t)))(function(t) {
				return t ? btoa(encodeURIComponent(t).replace(/%([0-9A-F]{2})/g, ((t, e) => String.fromCharCode(parseInt(e, 16))))) : t;
			}(Mo(e)));
			return {
				contentType: "application/x-www-form-urlencoded",
				body: n,
				estimatedSize: new Blob([n]).size
			};
		}
		var o = Mo(e);
		return {
			contentType: "application/json",
			body: o,
			estimatedSize: new Blob([o]).size
		};
	}
};
var Fo = (t) => {
	var e;
	var i;
	var r = () => "sendBeacon" === t.transport ? {
		url: Co(t.url, { compression: Jn.Base64 }),
		encodedBody: Ao(_({}, t, {
			compression: Jn.Base64,
			Ae: void 0
		}))
	} : {
		url: Io(t.url, "compression"),
		encodedBody: Ao(_({}, t, {
			compression: void 0,
			Ae: void 0
		}))
	};
	try {
		e = Ao(t);
	} catch (e) {
		if (P(t.compression, nn(t.url, "compression"))) return fi.error("Failed to gzip request body, sending uncompressed payload", e), r();
		throw e;
	}
	return e && P(t.compression, nn(t.url, "compression")) && !((i = e.body) instanceof ArrayBuffer ? R(new Uint8Array(i)) : ArrayBuffer.isView(i) && R(new Uint8Array(i.buffer, i.byteOffset, i.byteLength))) ? (Oo = !0, r()) : {
		url: t.url,
		encodedBody: e
	};
};
var Do = (t) => {
	try {
		return Fo(t);
	} catch (e) {
		fi.error(e), null == t.callback || t.callback({
			statusCode: 0,
			error: e
		});
		return;
	}
};
var No = function() {
	var t = p((function* (t) {
		var i = yield function(t, e, i) {
			return M.apply(this, arguments);
		}(Mo(t.data), c.DEBUG, { rethrow: !0 });
		if (!i) return t;
		var r = yield i.arrayBuffer();
		return _({}, t, { Ae: {
			contentType: Po,
			body: r,
			estimatedSize: r.byteLength
		} });
	}));
	return function(e) {
		return t.apply(this, arguments);
	};
}();
var Uo = /Failed to fetch|NetworkError|Load failed/i;
var Lo = (t) => {
	var e;
	var i = Do(t);
	if (i) {
		var r = i.url;
		var s = i.encodedBody;
		var o = null != s ? s : {};
		var l = o.contentType;
		var u = o.body;
		var h = o.estimatedSize;
		var d = new Headers();
		Pr(t.headers, (function(t, e) {
			d.append(e, t);
		})), l && d.append("Content-Type", l);
		var v = null;
		var c = !1;
		if (a) {
			var f = new a();
			v = {
				signal: f.signal,
				timeout: setTimeout((() => {
					var e;
					var i;
					c = !0, f.abort((e = t.timeout, (i = /* @__PURE__ */ new Error("PostHog request timed out" + (e ? " after " + e + "ms" : ""))).name = "AbortError", i));
				}), t.timeout)
			};
		}
		n(r, _({
			method: (null == t ? void 0 : t.method) || "GET",
			headers: d,
			keepalive: "POST" === t.method && !t.$e && 52428.8 > (h || 0),
			body: u,
			signal: null == (e = v) ? void 0 : e.signal
		}, t.fetchOptions)).then(((e) => e.text().then(((i) => {
			var r = {
				statusCode: e.status,
				text: i
			};
			if (200 === e.status) try {
				r.json = JSON.parse(i);
			} catch (t) {
				fi.error(t);
			}
			null == t.callback || t.callback(r);
		})))).catch(((e) => {
			c && "AbortError" === (null == e ? void 0 : e.name) || ((t) => "TypeError" === (null == t ? void 0 : t.name) && Uo.test((null == t ? void 0 : t.message) || ""))(e) ? fi.warn(e) : fi.error(e), null == t.callback || t.callback({
				statusCode: 0,
				error: e
			});
		})).finally((() => v ? clearTimeout(v.timeout) : null));
	}
};
var jo = (t) => {
	try {
		var e = Fo(t);
		var r = e.url;
		var s = e.encodedBody;
		var n = null != s ? s : {};
		var o = n.body;
		var a = n.estimatedSize;
		if (!o) return;
		var l = o instanceof Blob ? o : new Blob([o], { type: n.contentType });
		if (i.sendBeacon(r, l)) return;
		if (H(t.data) && t.data.length > 1 && (null != a ? a : 0) > 16384) {
			var u = Math.ceil(t.data.length / 2);
			jo(_({}, t, { data: t.data.slice(0, u) })), jo(_({}, t, { data: t.data.slice(u) }));
			return;
		}
		fi.warn("Beacon of ~" + (null != a ? a : 0) + " bytes was rejected by the browser, falling back to fetch"), Lo(_({}, t, { $e: !0 }));
	} catch (t) {
		fi.warn("Beacon send failed", t);
	}
};
var Bo = ["/e/", "/s/"];
var zo = (t, e) => {
	var i = ((t) => {
		var e = ((t) => {
			var e = sn(t);
			var i = (null == e ? void 0 : e.pathname) || t.split(/[?#]/)[0];
			return i ? "/" === i[0] ? i : "/" + i : "/";
		})(t);
		return Bo.some(((t) => ((t, e) => t.slice(t.length - e.length) === e)(e, t)));
	})(t);
	var r = i ? Io(t, "ver") : t;
	return Co(e === Jn.GZipJS ? Io(r, "compression") : r, _({ _: (/* @__PURE__ */ new Date()).getTime().toString() }, i ? {} : { ver: c.JS_SDK_VERSION }, e === Jn.GZipJS ? {} : { compression: e }));
};
var Ho = [];
n && Ho.push({
	transport: "fetch",
	method: Lo
}), o && Ho.push({
	transport: "XHR",
	method(t) {
		var e = Do(t);
		if (e) {
			var i = new o();
			var r = e.encodedBody;
			i.open(t.method || "GET", e.url, !0);
			var s = null != r ? r : {};
			var n = s.contentType;
			var a = s.body;
			Pr(t.headers, (function(t, e) {
				i.setRequestHeader(e, t);
			})), n && i.setRequestHeader("Content-Type", n), t.timeout && (i.timeout = t.timeout), i.onreadystatechange = () => {
				if (4 === i.readyState) {
					var e = {
						statusCode: i.status,
						text: i.responseText
					};
					if (200 === i.status) try {
						e.json = JSON.parse(i.responseText);
					} catch (t) {}
					null == t.callback || t.callback(e);
				}
			}, i.send(a);
		}
	}
}), null != i && i.sendBeacon && Ho.push({
	transport: "sendBeacon",
	method: jo
});
var qo = 3e3;
var Vo = class {
	constructor(t, e) {
		this.Lr = !0, this.Ar = [], this.$r = ht((null == e ? void 0 : e.flush_interval_ms) || qo, 250, 5e3, fi.createLogger("flush interval"), qo), this.Nr = t;
	}
	enqueue(t) {
		this.Ar.push(t), this.Dr || this.qr();
	}
	unload() {
		this.jr();
		var t = this.Ar.length > 0 ? this.Hr() : {};
		var e = Object.values(t);
		[...e.filter(((t) => 0 === t.url.indexOf("/e"))), ...e.filter(((t) => 0 !== t.url.indexOf("/e")))].map(((t) => {
			this.Br(_({}, t, { transport: "sendBeacon" }));
		}));
	}
	enable() {
		this.Lr = !1, this.qr();
	}
	qr() {
		var t = this;
		this.Lr || (this.Dr = setTimeout((() => {
			if (this.jr(), this.Ar.length > 0) {
				var e = this.Hr();
				var i = function() {
					var i = e[r];
					var s = (/* @__PURE__ */ new Date()).getTime();
					i.data && H(i.data) && Pr(i.data, ((t) => {
						t.offset = Math.abs(t.timestamp - s), delete t.timestamp;
					})), t.Br(i);
				};
				for (var r in e) i();
			}
		}), this.$r));
	}
	Br(t) {
		try {
			this.Nr(t);
		} catch (t) {
			fi.error(t);
		}
	}
	jr() {
		clearTimeout(this.Dr), this.Dr = void 0;
	}
	Hr() {
		var t = {};
		return Pr(this.Ar, ((e) => {
			var i;
			var r = e;
			var s = (r ? r.batchKey : null) || r.url;
			W(t[s]) && (t[s] = _({}, r, { data: [] })), null == (i = t[s].data) || i.push(r.data);
		})), this.Ar = [], t;
	}
};
var Go = ["retriesPerformedSoFar"];
var Wo = class {
	constructor(e) {
		this.Ur = !1, this.zr = 3e3, this.Ar = [], this._instance = e, this.Ar = [], this.Vr = !0, !W(t) && "onLine" in t.navigator && (this.Vr = t.navigator.onLine, this.Wr = () => {
			this.Vr = !0, this.Zr();
		}, this.Gr = () => {
			this.Vr = !1;
		}, Nr(t, "online", this.Wr), Nr(t, "offline", this.Gr));
	}
	get length() {
		return this.Ar.length;
	}
	retriableRequest(t) {
		var e = t.retriesPerformedSoFar;
		var i = g(t, Go);
		Z(e) && (i.url = Co(i.url, { retry_count: e })), this._instance._send_request(_({}, i, { callback: (t) => {
			if (200 !== t.statusCode && (400 > t.statusCode || t.statusCode >= 500)) {
				if ((0 === t.statusCode ? 3 : 10) > (null != e ? e : 0)) return void this.Ot(_({ retriesPerformedSoFar: e }, i));
				0 === t.statusCode && fi.warn("Request failed before receiving an HTTP response; this can happen due to network issues, CORS, browser blocking, or ad blockers. Stopped retrying after " + (null != e ? e : 0) + " retries.");
			}
			null == i.callback || i.callback(t);
		} }));
	}
	Ot(t) {
		var e = t.retriesPerformedSoFar || 0;
		t.retriesPerformedSoFar = e + 1;
		var i = function(t) {
			var e = 3e3 * Math.pow(2, t);
			var i = e / 2;
			var r = Math.min(18e5, e);
			var s = Math.random() - .5;
			return Math.ceil(r + s * (r - i));
		}(e);
		var r = Date.now() + i;
		this.Ar.push({
			retryAt: r,
			requestOptions: t
		});
		var s = "Enqueued failed request for retry in " + i;
		navigator.onLine || (s += " (Browser is offline)"), fi.warn(s), this.Ur || (this.Ur = !0, this.Qr());
	}
	Qr() {
		if (this.Jr && clearTimeout(this.Jr), 0 === this.Ar.length) return this.Ur = !1, void (this.Jr = void 0);
		this.Jr = setTimeout((() => {
			this.Vr && this.Ar.length > 0 && this.Zr(), this.Qr();
		}), this.zr);
	}
	Zr() {
		var t = Date.now();
		var e = [];
		var i = this.Ar.filter(((i) => t > i.retryAt || (e.push(i), !1)));
		if (this.Ar = e, i.length > 0) for (var r of i) this.retriableRequest(r.requestOptions);
	}
	unload() {
		for (var e of (this.Jr && (clearTimeout(this.Jr), this.Jr = void 0), this.Ur = !1, W(t) || (this.Wr && (t.removeEventListener("online", this.Wr), this.Wr = void 0), this.Gr && (t.removeEventListener("offline", this.Gr), this.Gr = void 0)), this.Ar)) {
			var i = e.requestOptions;
			try {
				this._instance._send_request(_({}, i, { transport: "sendBeacon" }));
			} catch (t) {
				fi.error(t);
			}
		}
		this.Ar = [];
	}
};
var Jo = class {
	constructor(t) {
		this.Kr = () => {
			var t;
			var e;
			var i;
			var r;
			this.Yr || (this.Yr = {});
			var s = this.scrollElement();
			var n = this.scrollY();
			var o = s ? Math.max(0, s.scrollHeight - s.clientHeight) : 0;
			var a = n + ((null == s ? void 0 : s.clientHeight) || 0);
			var l = (null == s ? void 0 : s.scrollHeight) || 0;
			this.Yr.lastScrollY = Math.ceil(n), this.Yr.maxScrollY = Math.max(n, null !== (t = this.Yr.maxScrollY) && void 0 !== t ? t : 0), this.Yr.maxScrollHeight = Math.max(o, null !== (e = this.Yr.maxScrollHeight) && void 0 !== e ? e : 0), this.Yr.lastContentY = a, this.Yr.maxContentY = Math.max(a, null !== (i = this.Yr.maxContentY) && void 0 !== i ? i : 0), this.Yr.maxContentHeight = Math.max(l, null !== (r = this.Yr.maxContentHeight) && void 0 !== r ? r : 0);
		}, this._instance = t;
	}
	get Xr() {
		return this._instance.config.scroll_root_selector;
	}
	getContext() {
		return this.Yr;
	}
	resetContext() {
		var t = this.Yr;
		return setTimeout(this.Kr, 0), t;
	}
	startMeasuringScrollPosition() {
		Nr(t, "scroll", this.Kr, { capture: !0 }), Nr(t, "scrollend", this.Kr, { capture: !0 }), Nr(t, "resize", this.Kr);
	}
	scrollElement() {
		if (!this.Xr) return null == t ? void 0 : t.document.documentElement;
		for (var i of H(this.Xr) ? this.Xr : [this.Xr]) {
			var r = null == t ? void 0 : t.document.querySelector(i);
			if (r) return r;
		}
	}
	ti(e) {
		var i = "y" === e ? "scrollTop" : "scrollLeft";
		if (this.Xr) {
			var r = this.scrollElement();
			return r && r[i] || 0;
		}
		return t ? "y" === e ? t.scrollY || t.pageYOffset || t.document.documentElement.scrollTop || 0 : t.scrollX || t.pageXOffset || t.document.documentElement.scrollLeft || 0 : 0;
	}
	scrollY() {
		return this.ti("y");
	}
	scrollX() {
		return this.ti("x");
	}
};
var Ko = (t) => wn(null == t ? void 0 : t.config.mask_personal_data_properties, null == t ? void 0 : t.config.custom_personal_data_properties, null == t ? void 0 : t.config.disable_capture_url_hashes);
var Yo = class {
	constructor(t, e, i, r) {
		this.ei = (t) => {
			var e = this.ri();
			if (!e || e.sessionId !== t) {
				var i = {
					sessionId: t,
					props: this.ii(this._instance)
				};
				this.ni.register({ [nr]: i });
			}
		}, this._instance = t, this.si = e, this.ni = i, this.ii = r || Ko, this.si.onSessionId(this.ei);
	}
	ri() {
		return this.ni.props[nr];
	}
	getSetOnceProps() {
		var t;
		var e = null == (t = this.ri()) ? void 0 : t.props;
		return e ? "r" in e ? En(e, this._instance.config.disable_capture_url_hashes) : {
			$referring_domain: e.referringDomain,
			$pathname: e.initialPathName,
			utm_source: e.utm_source,
			utm_campaign: e.utm_campaign,
			utm_medium: e.utm_medium,
			utm_content: e.utm_content,
			utm_term: e.utm_term
		} : {};
	}
	getSessionProps() {
		var t = {};
		return Pr(Ar(this.getSetOnceProps()), ((e, i) => {
			"$current_url" === i && (i = "url"), t["$session_entry_" + U(i)] = e;
		})), t;
	}
};
var Qo = class {
	constructor() {
		this.oi = {};
	}
	on(t, e) {
		return this.oi[t] || (this.oi[t] = []), this.oi[t].push(e), () => {
			this.oi[t] = this.oi[t].filter(((t) => t !== e));
		};
	}
	emit(t, e) {
		for (var i of this.oi[t] || []) i(e);
		for (var r of this.oi["*"] || []) r(t, e);
	}
};
var Xo = pi("[SessionId]");
var Zo = class {
	on(t, e) {
		return this.ai.on(t, e);
	}
	constructor(t, e, i) {
		var r;
		if (this.li = null, this.ui = [], this.hi = void 0, this.di = !1, this.ai = new Qo(), this.ci = (t, e) => !(!Z(t) || !Z(e)) && Math.abs(t - e) > this.sessionTimeoutMs, !t.persistence) throw new Error("SessionIdManager requires a PostHogPersistence instance");
		if (t.config.cookieless_mode === mr) throw new Error("SessionIdManager cannot be used with cookieless_mode=\"always\"");
		this.Se = t.config, this.ni = t.persistence, this.vi = void 0, this.fi = void 0, this._sessionStartTimestamp = null, this._sessionActivityTimestamp = null, this.pi = e || qr, this.gi = i || qr;
		var s = this.Se.persistence_name || this.Se.token;
		if (this._sessionTimeoutMs = 1e3 * ht(this.Se.session_idle_timeout_seconds || 1800, 60, 36e3, Xo.createLogger("session_idle_timeout_seconds"), 1800), t.register({ $configured_session_timeout_ms: this._sessionTimeoutMs }), this.mi(), this.yi = "ph_" + s + "_window_id", this.bi = "ph_" + s + "_primary_window_exists", this.wi()) {
			var n = es.D(this.yi);
			var o = es.D(this.bi);
			n && !o ? this.vi = n : es.P(this.yi), es.q(this.bi, !0);
		}
		if (null != (r = this.Se.bootstrap) && r.sessionID) try {
			var a = ((t) => {
				var e = this.Se.bootstrap.sessionID.replace(/-/g, "");
				if (32 !== e.length) throw new Error("Not a valid UUID");
				if ("7" !== e[12]) throw new Error("Not a UUIDv7");
				return parseInt(e.substring(0, 12), 16);
			})();
			this.xi(this.Se.bootstrap.sessionID, (/* @__PURE__ */ new Date()).getTime(), a);
		} catch (t) {
			Xo.error("Invalid sessionID in bootstrap", t);
		}
		this.ki();
	}
	get sessionTimeoutMs() {
		return this._sessionTimeoutMs;
	}
	onSessionId(t) {
		return W(this.ui) && (this.ui = []), this.ui.push(t), this.fi && t(this.fi, this.vi), () => {
			this.ui = this.ui.filter(((e) => e !== t));
		};
	}
	wi() {
		return "memory" !== this.Se.persistence && !this.ni.sr && es.N();
	}
	Si(t) {
		t !== this.vi && (this.vi = t, this.wi() && es.q(this.yi, t));
	}
	Ci() {
		return this.vi ? this.vi : this.wi() ? es.D(this.yi) : null;
	}
	Ii(t) {
		var e = this.li;
		return !Y(e) && !Y(t) && 5e3 > Math.abs(t - e);
	}
	xi(t, e, i) {
		var r = e !== this._sessionActivityTimestamp;
		var s = !(t !== this.fi || i !== this._sessionStartTimestamp);
		this._sessionStartTimestamp = i, this._sessionActivityTimestamp = e, this.fi = t, s && !r || s && this.Ii(e) || (this.li = e, this.ni.register({ [Ui]: [
			e,
			t,
			i
		] }));
	}
	Ti() {
		var t;
		var e = null == (t = this.Se) ? void 0 : t.persistence_save_debounce_ms;
		return Z(e) && e > 0;
	}
	Mi() {
		this.Ti() ? this.ni.refreshKey(Ui) : (this.ni.flush(), this.ni.load());
	}
	Ei() {
		var t;
		if (!Y(this._sessionActivityTimestamp) && this._sessionActivityTimestamp !== this.li) {
			this.Mi();
			var e = this.Ri();
			e[1] === this.fi && e[2] === this._sessionStartTimestamp && (this.li = this._sessionActivityTimestamp, this.ni.register({ [Ui]: [
				this._sessionActivityTimestamp,
				null !== (t = this.fi) && void 0 !== t ? t : null,
				this._sessionStartTimestamp
			] }), this.ni.flush());
		}
	}
	Pi() {
		var t = this.Ri()[0];
		var e = Z(t) ? t : 0;
		var i = Z(this._sessionActivityTimestamp) ? this._sessionActivityTimestamp : 0;
		return Math.max(e, i);
	}
	Oi(t) {
		return this.Mi(), this.ci(t, this.Pi());
	}
	Ri() {
		var t = this.ni.props[Ui];
		return H(t) && 2 === t.length && t.push(t[0]), t || [
			0,
			null,
			0
		];
	}
	resetSessionId() {
		this.li = null, clearTimeout(this.Fi), this.Fi = void 0, this.xi(null, null, null);
	}
	destroy() {
		this.di = !0, this.Ei(), clearTimeout(this.Fi), this.Fi = void 0, this.hi && t && (t.removeEventListener(xr, this.hi, { capture: !1 }), this.hi = void 0), this.ui = [];
	}
	ki() {
		this.hi = () => {
			this.Ei(), this.wi() && es.P(this.bi);
		}, Nr(t, xr, this.hi, { capture: !1 });
	}
	checkAndGetSessionAndWindowId(t, e) {
		if (void 0 === t && (t = !1), void 0 === e && (e = null), this.Se.cookieless_mode === mr) throw new Error("checkAndGetSessionAndWindowId should not be called with cookieless_mode=\"always\"");
		var i = e || (/* @__PURE__ */ new Date()).getTime();
		var r = this.Ri();
		var s = r[1];
		var n = r[2];
		var o = this.Pi();
		var a = this.Ci();
		var l = Z(n) && Math.abs(i - n) > 864e5;
		var u = !1;
		var h = !1;
		var d = !s;
		var v = s;
		var c = !d && !t && this.ci(i, o);
		if (c) {
			(c = this.Oi(i)) || Xo.info("cross-tab refresh kept the session alive", { sessionId: s });
			var f = this.Ri();
			s = f[1], n = f[2];
		}
		d || c || l ? (s = this.pi(), a = this.gi(), Xo.info("new session ID generated", {
			sessionId: s,
			windowId: a,
			changeReason: {
				noSessionId: d,
				activityTimeout: c,
				sessionPastMaximumLength: l
			}
		}), n = i, u = !0) : (a || (a = this.gi(), u = !0), (h = s !== v) && (Xo.info("adopted cross-tab session id", {
			sessionId: s,
			windowId: a
		}), u = !0));
		var p = Z(o) && t && !l ? o : i;
		var _ = Z(n) ? n : (/* @__PURE__ */ new Date()).getTime();
		this.Si(a), this.xi(s, p, _), t || this.mi();
		var g = {
			noSessionId: d,
			activityTimeout: c,
			sessionPastMaximumLength: l,
			crossTabAdoption: h
		};
		return u && this.ui.forEach(((t) => t(s, a, g))), {
			sessionId: s,
			windowId: a,
			sessionStartTimestamp: _,
			changeReason: u ? g : void 0,
			lastActivityTimestamp: o
		};
	}
	mi() {
		this.di || (clearTimeout(this.Fi), this.Fi = setTimeout((() => {
			if (!this.di) if (this.Oi((/* @__PURE__ */ new Date()).getTime())) {
				var t = this.fi;
				this.resetSessionId(), this.ai.emit("forcedIdleReset", { idleSessionId: t });
			} else this.mi();
		}), 1.1 * this.sessionTimeoutMs));
	}
};
var ta = function(t, e) {
	if (!t) return !1;
	var i = t.userAgent;
	if (i && F(i, e)) return !0;
	try {
		var r = null == t ? void 0 : t.userAgentData;
		if (null != r && r.brands && r.brands.some(((t) => F(null == t ? void 0 : t.brand, e)))) return !0;
	} catch (t) {}
	return !!t.webdriver;
};
function ea() {
	return (ea = p((function* () {
		var t = null == i ? void 0 : i.userAgentData;
		if (null != t && t.getHighEntropyValues) try {
			var e = yield t.getHighEntropyValues(["model"]);
			var r = null == e ? void 0 : e.model;
			return J(r) && r.length > 0 ? r : void 0;
		} catch (t) {
			fi.info("Unable to resolve $device_model from userAgentData.getHighEntropyValues", t);
			return;
		}
	}))).apply(this, arguments);
}
var ia = function(t, e) {
	if (!function(t) {
		try {
			new RegExp(t);
		} catch (t) {
			return !1;
		}
		return !0;
	}(e)) return !1;
	try {
		return new RegExp(e).test(t);
	} catch (t) {
		return !1;
	}
};
function ra(t, e, i) {
	return Mo({
		distinct_id: t,
		userPropertiesToSet: e,
		userPropertiesToSetOnce: i
	});
}
var sa = {
	exact: (t, e) => e.some(((e) => t.some(((t) => e === t)))),
	is_not: (t, e) => e.every(((e) => t.every(((t) => e !== t)))),
	regex: (t, e) => e.some(((e) => t.some(((t) => ia(e, t))))),
	not_regex: (t, e) => e.every(((e) => t.every(((t) => !ia(e, t))))),
	icontains: (t, e) => e.map(na).some(((e) => t.map(na).some(((t) => e.includes(t))))),
	not_icontains: (t, e) => e.map(na).every(((e) => t.map(na).every(((t) => !e.includes(t))))),
	gt: (t, e) => e.some(((e) => {
		var i = parseFloat(e);
		return !isNaN(i) && t.some(((t) => i > parseFloat(t)));
	})),
	lt: (t, e) => e.some(((e) => {
		var i = parseFloat(e);
		return !isNaN(i) && t.some(((t) => i < parseFloat(t)));
	}))
};
var na = (t) => t.toLowerCase();
function oa(t, e) {
	return !t || Object.entries(t).every(((t) => {
		var i = t[1];
		var r = null == e ? void 0 : e[t[0]];
		if (W(r) || Y(r)) return !1;
		var s = [String(r)];
		var n = sa[i.operator];
		return !!n && n(i.values, s);
	}));
}
var aa = "custom";
var la = "i.posthog.com";
var ua = /^\/static\//;
var ha = class {
	constructor(t) {
		this.Li = {}, this.instance = t;
	}
	get apiHost() {
		var t = this.instance.config.api_host.trim().replace(/\/$/, "");
		return "https://app.posthog.com" === t ? "https://us.i.posthog.com" : t;
	}
	get flagsApiHost() {
		var t = this.instance.config.flags_api_host;
		return t ? t.trim().replace(/\/$/, "") : this.apiHost;
	}
	get uiHost() {
		var t;
		var e = null == (t = this.instance.config.ui_host) ? void 0 : t.replace(/\/$/, "");
		return e || (e = this.apiHost.replace("." + la, ".posthog.com")), "https://app.posthog.com" === e ? "https://us.posthog.com" : e;
	}
	get region() {
		return this.Li[this.apiHost] || (this.Li[this.apiHost] = /https:\/\/(app|us|us-assets)(\.i)?\.posthog\.com/i.test(this.apiHost) ? "us" : /https:\/\/(eu|eu-assets)(\.i)?\.posthog\.com/i.test(this.apiHost) ? "eu" : aa), this.Li[this.apiHost];
	}
	Ai(t) {
		if (ua.test(t)) {
			var e = this.instance.config.asset_host;
			if ("string" == typeof e) return e.trim().replace(/\/$/, "") || void 0;
		}
	}
	endpointFor(t, e) {
		if (void 0 === e && (e = ""), e && (e = "/" === e[0] ? e : "/" + e), "ui" === t) return this.uiHost + e;
		if ("flags" === t) return this.flagsApiHost + e;
		if ("assets" === t) {
			var i = this.Ai(e);
			if (i) return "" + i + e;
		}
		if (this.region === aa) return this.apiHost + e;
		var r = la + e;
		switch (t) {
			case "assets": return "https://" + this.region + "-assets." + r;
			case "api": return "https://" + this.region + "." + r;
		}
	}
};
function da(t) {
	var e;
	return !(null == (e = t.conditions) || null == (e = e.events) || null == (e = e.values) || !e.length);
}
var va = pi("[Surveys]");
var ca = "seenSurvey_";
var fa = (t) => {
	try {
		var e = ((t) => ((t, e) => "" + ca + function(t) {
			return t.current_iteration && t.current_iteration > 0 ? t.id + "_" + t.current_iteration : t.id;
		}(e))(0, t))(t);
		if (localStorage.getItem(e)) return;
		localStorage.setItem(e, "true");
	} catch (t) {
		va.error("Failed to persist survey seen state", t);
	}
};
var pa = [
	Mn.Popover,
	Mn.Widget,
	Mn.API
];
var _a = {
	ignoreConditions: !1,
	ignoreDelay: !1,
	displayType: Ln.Popover
};
var ga = pi("[PostHog ExternalIntegrations]");
var ma = {
	intercom: "intercom-integration",
	crispChat: "crisp-chat-integration"
};
var ba = class {
	constructor(t) {
		this._instance = t;
	}
	Ue(t, e) {
		var i;
		null == (i = h.__PosthogExtensions__) || null == i.loadExternalDependency || i.loadExternalDependency(this._instance, t, ((t) => {
			if (t) return ga.error("failed to load script", t);
			e();
		}));
	}
	startIfEnabledOrStop() {
		var t = this;
		var e = function() {
			var e;
			var r;
			var s;
			var n = i[0];
			var o = i[1];
			!o || null != (e = h.__PosthogExtensions__) && null != (e = e.integrations) && e[n] || t.Ue(ma[n], (() => {
				var e;
				null == (e = h.__PosthogExtensions__) || null == (e = e.integrations) || null == (e = e[n]) || e.start(t._instance);
			})), !o && null != (r = h.__PosthogExtensions__) && null != (r = r.integrations) && r[n] && (null == (s = h.__PosthogExtensions__) || null == (s = s.integrations) || null == (s = s[n]) || s.stop());
		};
		for (var i of Object.entries(null !== (r = this._instance.config.integrations) && void 0 !== r ? r : {})) {
			var r;
			e();
		}
	}
};
var ya = {};
var wa = 0;
var Ea = () => {};
var xa = "Consent opt in/out is not valid with cookieless_mode=\"always\" and will be ignored";
var Sa = "Surveys module not available";
var ka = "sanitize_properties is deprecated. Use before_send instead";
var Ta = "Invalid value for property_denylist config: ";
var $a = "posthog";
var Ra = !Ro && -1 === (null == u ? void 0 : u.indexOf("MSIE")) && -1 === (null == u ? void 0 : u.indexOf("Mozilla"));
var Pa = (e) => {
	var i;
	return _({
		api_host: "https://us.i.posthog.com",
		flags_api_host: null,
		ui_host: null,
		asset_host: null,
		token: "",
		autocapture: !0,
		cross_subdomain_cookie: Dr(null == r ? void 0 : r.location),
		persistence: "localStorage+cookie",
		persistence_name: "",
		cookie_persisted_properties: [],
		loaded: Ea,
		save_campaign_params: !0,
		custom_campaign_params: [],
		custom_blocked_useragents: [],
		save_referrer: !0,
		capture_pageleave: "if_capture_pageview",
		defaults: null != e ? e : "unset",
		__preview_deferred_init_extensions: !1,
		__preview_external_dependency_versioned_paths: !1,
		__preview_cookie_wins_on_conflict: !1,
		debug: s && J(null == s ? void 0 : s.search) && -1 !== s.search.indexOf("__posthog_debug=true") || !1,
		cookie_expiration: 365,
		upgrade: !1,
		disable_session_recording: !1,
		disable_persistence: !1,
		disable_web_experiments: !0,
		disable_surveys: !1,
		disable_surveys_automatic_display: !1,
		disable_conversations: !1,
		disable_product_tours: !1,
		disableDeviceModel: !1,
		disable_external_dependency_loading: !1,
		strict_script_versioning: !1,
		enable_recording_console_log: void 0,
		secure_cookie: "https:" === (null == t || null == (i = t.location) ? void 0 : i.protocol),
		ip: !1,
		opt_out_capturing_by_default: !1,
		opt_out_persistence_by_default: !1,
		opt_out_useragent_filter: !1,
		opt_out_capturing_persistence_type: "localStorage",
		consent_persistence_name: null,
		opt_out_capturing_cookie_prefix: null,
		opt_in_site_apps: !1,
		property_denylist: [],
		respect_dnt: !1,
		sanitize_properties: null,
		request_headers: {},
		request_batching: !0,
		properties_string_max_length: 65535,
		mask_all_element_attributes: !1,
		mask_all_text: !1,
		mask_personal_data_properties: !1,
		custom_personal_data_properties: [],
		advanced_disable_flags: !1,
		advanced_disable_decide: !1,
		advanced_disable_feature_flags: !1,
		advanced_disable_feature_flags_on_first_load: !1,
		advanced_only_evaluate_survey_feature_flags: !1,
		advanced_feature_flags_dedup_per_session: !1,
		advanced_enable_surveys: !1,
		advanced_disable_toolbar_metrics: !1,
		feature_flag_request_timeout_ms: 3e3,
		surveys_request_timeout_ms: 1e4,
		on_request_error(t) {
			fi.error("Bad HTTP status: " + t.statusCode + " " + t.text);
		},
		get_device_id: (t) => t,
		capture_performance: void 0,
		name: "posthog",
		bootstrap: {},
		disable_compression: !1,
		session_idle_timeout_seconds: 1800,
		person_profiles: wr,
		before_send: void 0,
		get_current_url: void 0,
		request_queue_config: { flush_interval_ms: qo },
		error_tracking: {},
		_onCapture: Ea
	}, ((t) => ({
		rageclick: t && t >= "2026-05-30" ? {
			content_ignorelist: Ss,
			ignore_text_selection: !0
		} : !t || "2025-11-30" > t || { content_ignorelist: !0 },
		capture_pageview: !t || "2025-05-24" > t || "history_change",
		session_recording: t && t >= "2026-06-25" ? {
			strictMinimumDuration: !0,
			canvasCapture: { resolutionScale: .6 },
			streamNetworkBody: !0
		} : t && t >= "2026-05-30" ? {
			strictMinimumDuration: !0,
			canvasCapture: { resolutionScale: .6 }
		} : t && t >= "2025-11-30" ? { strictMinimumDuration: !0 } : {},
		external_scripts_inject_target: t && t >= "2026-01-30" ? "head" : "body",
		internal_or_test_user_hostname: t && t >= "2026-01-30" ? /^(localhost|127\.0\.0\.1)$/ : void 0,
		persistence_save_debounce_ms: t && t >= "2026-05-30" ? 250 : 0,
		split_storage: !(!t || "2026-05-30" > t),
		detect_google_search_app: !(!t || "2026-05-30" > t),
		disable_capture_url_hashes: !(!t || "2026-06-25" > t)
	}))(e));
};
var Oa = [
	["process_person", "person_profiles"],
	["xhr_headers", "request_headers"],
	["cookie_name", "persistence_name"],
	["disable_cookie", "disable_persistence"],
	["__preview_disable_beacon", "disable_beacon"],
	["store_google", "save_campaign_params"],
	["verbose", "debug"]
];
var Ia = (t) => {
	var e = {};
	for (var i of Oa) {
		var r = i[0];
		var s = i[1];
		W(t[r]) || (e[s] = t[r]);
	}
	var n = Or({}, e, t);
	var o = t.__preview_external_dependency_versioned_paths;
	return W(o) || (W(t.strict_script_versioning) && (n.strict_script_versioning = !!o), J(o) && W(t.asset_host) && (n.asset_host = o)), H(t.property_blacklist) && (W(t.property_denylist) ? n.property_denylist = t.property_blacklist : H(t.property_denylist) ? n.property_denylist = [...t.property_blacklist, ...t.property_denylist] : fi.error(Ta + t.property_denylist)), n;
};
var Ca = class {
	constructor() {
		this.__forceAllowLocalhost = !1;
	}
	get $i() {
		return this.__forceAllowLocalhost;
	}
	set $i(t) {
		fi.error("WebPerformanceObserver is deprecated and has no impact on network capture. Use `_forceAllowLocalhostNetworkCapture` on `posthog.sessionRecording`"), this.__forceAllowLocalhost = t;
	}
};
var Ma = class Ma {
	Ni(t, e) {
		if (t) {
			var i = this.Di.indexOf(t);
			-1 !== i && this.Di.splice(i, 1);
		}
		return this.Di.push(e), null == e.initialize || e.initialize(), e;
	}
	qi() {
		return this.config.cookieless_mode === mr || this.config.cookieless_mode === gr && this.consent.isRejected();
	}
	get decideEndpointWasHit() {
		var t;
		var e;
		return null !== (t = null == (e = this.featureFlags) ? void 0 : e.hasLoadedFlags) && void 0 !== t && t;
	}
	get flagsEndpointWasHit() {
		var t;
		var e;
		return null !== (t = null == (e = this.featureFlags) ? void 0 : e.hasLoadedFlags) && void 0 !== t && t;
	}
	constructor() {
		var t;
		this.webPerformance = new Ca(), this.ji = !1, this.version = c.LIB_VERSION, this.Hi = new Qo(), this.Di = [], this._calculate_event_properties = this.calculateEventProperties.bind(this), this.config = Pa(), this.SentryIntegration = Qs, this.sentryIntegration = (t) => function(t, e) {
			var i = Ys(t, e);
			return {
				name: Ks,
				processEvent: (t) => i(t)
			};
		}(this, t), this.__request_queue = [], this.__loaded = !1, this.analyticsDefaultEndpoint = "/e/", this.Bi = !1, this.Ui = null, this.zi = null, this.Vi = null, this.scrollManager = new Jo(this), this.pageViewManager = new Xs(this), this.rateLimiter = new qn(this), this.requestRouter = new ha(this), this.consent = new is(this), this.externalIntegrations = new ba(this);
		var e = null !== (t = Ma.__defaultExtensionClasses) && void 0 !== t ? t : {};
		this.featureFlags = e.featureFlags && new e.featureFlags(this), this.toolbar = e.toolbar && new e.toolbar(this), this.surveys = e.surveys && new e.surveys(this), this.conversations = e.conversations && new e.conversations(this), this.logs = e.logs && new e.logs(this), this.metrics = e.metrics && new e.metrics(this), this.experiments = e.experiments && new e.experiments(this), this.exceptions = e.exceptions && new e.exceptions(this), this.people = {
			set: (t, e, i) => {
				var r = J(t) ? { [t]: e } : t;
				this.setPersonProperties(r), i?.({});
			},
			set_once: (t, e, i) => {
				var r = J(t) ? { [t]: e } : t;
				this.setPersonProperties(void 0, r), i?.({});
			}
		}, this.on("eventCaptured", ((t) => fi.info("send \"" + (null == t ? void 0 : t.event) + "\"", t)));
	}
	init(t, e, i) {
		if (i && i !== $a) {
			var r;
			var s = null !== (r = ya[i]) && void 0 !== r ? r : new Ma();
			return s._init(t, e, i), ya[i] = s, ya[$a][i] = s, s;
		}
		return this._init(t, e, i);
	}
	_init(e, i, r) {
		var s;
		var n;
		void 0 === i && (i = {});
		var o = J(e) ? e.trim() : "";
		if (!o) return fi.critical("PostHog was initialized without a token. This likely indicates a misconfiguration. Please check the first argument passed to posthog.init()"), this;
		if (this.__loaded) return console.warn("[PostHog.js]", "You have already initialized PostHog! Re-initializing is a no-op"), this;
		this.__loaded = !0, this.config = {}, i.debug = this.Wi(i.debug), this.Zi = i, this.Gi = [], i.person_profiles ? this.zi = i.person_profiles : i.process_person && (this.zi = i.process_person);
		var a = Pa(i.defaults);
		var l = Ia(i);
		var u = Or({}, a, l, {
			name: r,
			token: o
		});
		V(a.rageclick) && V(l.rageclick) && (u.rageclick = Or({}, a.rageclick, l.rageclick)), V(a.session_recording) && V(l.session_recording) && (u.session_recording = Or({}, a.session_recording, l.session_recording)), this.set_config(u), this.config.on_xhr_error && fi.error("on_xhr_error is deprecated. Use on_request_error instead"), this.compression = i.disable_compression ? void 0 : Jn.GZipJS;
		var h = this.Qi();
		this.persistence = new Rn(this.config, h), this.sessionPersistence = "sessionStorage" === this.config.persistence || "memory" === this.config.persistence ? this.persistence : new Rn(_({}, this.config, { persistence: "sessionStorage" }), h, !1);
		var d = _({}, this.persistence.props);
		var v = _({}, this.sessionPersistence.props);
		this.register({ $initialization_time: (/* @__PURE__ */ new Date()).toISOString() }), this.Ji = new Vo(((t) => this.Ki(t)), this.config.request_queue_config), this.Yi = new Wo(this), this.__request_queue = [];
		var f = this.qi();
		if (f || (this.sessionManager = new Zo(this), this.sessionPropsManager = new Yo(this, this.sessionManager, this.persistence)), this.config.__preview_deferred_init_extensions ? (fi.info("Deferring extension initialization to improve startup performance"), setTimeout((() => {
			this.Xi(f);
		}), 0)) : (fi.info("Initializing extensions synchronously"), this.Xi(f)), c.DEBUG = c.DEBUG || this.config.debug, c.DEBUG && fi.info("Starting in debug mode", {
			this: this,
			config: i,
			thisC: _({}, this.config),
			p: d,
			s: v
		}), !this.config.identity_distinct_id || null != (s = i.bootstrap) && s.distinctID || (i.bootstrap = _({}, i.bootstrap, {
			distinctID: this.config.identity_distinct_id,
			isIdentifiedID: !0
		})), void 0 !== (null == (n = i.bootstrap) ? void 0 : n.distinctID)) {
			var p = i.bootstrap.distinctID;
			var g = this.get_distinct_id();
			var m = this.persistence.get_property(sr);
			if (i.bootstrap.isIdentifiedID && null != g && g !== p && m === br) this.identify(p);
			else if (i.bootstrap.isIdentifiedID && null != g && g !== p && m === yr) fi.warn("Bootstrap distinctID differs from an already-identified user. The existing identity is preserved. Call reset() before reinitializing if you intend to switch users.");
			else {
				var b = this.config.get_device_id(qr());
				var y = i.bootstrap.isIdentifiedID ? b : p;
				this.persistence.set_property(sr, i.bootstrap.isIdentifiedID ? yr : br), this.register({
					distinct_id: p,
					$device_id: y
				});
			}
		}
		if (f) this.register_once({
			distinct_id: vr,
			$device_id: null
		}, "");
		else if (!this.get_distinct_id()) {
			var w = this.config.get_device_id(qr());
			this.register_once({
				distinct_id: w,
				$device_id: w
			}, ""), this.persistence.set_property(sr, br);
		}
		return Nr(t, "onpagehide" in self ? "pagehide" : "unload", this._handle_unload.bind(this), { passive: !1 }), i.segment ? function(t, e) {
			var i = t.config.segment;
			if (!i) return e();
			(function(t, e) {
				var i = t.config.segment;
				if (!i) return e();
				var r = (i) => {
					var r = () => i.anonymousId() || qr();
					t.config.get_device_id = r, i.id() && (t.register({
						distinct_id: i.id(),
						$device_id: r()
					}), t.persistence.set_property(sr, yr)), e();
				};
				var s = i.user();
				"then" in s && q(s.then) ? s.then(r) : r(s);
			})(t, (() => {
				i.register(((t) => {
					"undefined" != typeof Promise && Promise.resolve || Js.warn("This browser does not have Promise support, and can not use the segment integration");
					var e = (e, i) => {
						if (!i) return e;
						e.event.userId || e.event.anonymousId === t.get_distinct_id() || (Js.info("No userId set, resetting PostHog"), t.reset()), e.event.userId && e.event.userId !== t.get_distinct_id() && (Js.info("UserId set, identifying with PostHog"), t.identify(e.event.userId));
						var r = t.calculateEventProperties(i, e.event.properties);
						return e.event.properties = Object.assign({}, r, e.event.properties), e;
					};
					return {
						name: "PostHog JS",
						type: "enrichment",
						version: "1.0.0",
						isLoaded: () => !0,
						load: () => Promise.resolve(),
						track: (t) => e(t, t.event.event),
						page: (t) => e(t, Sr),
						identify: (t) => e(t, Tr),
						screen: (t) => e(t, "$screen")
					};
				})(t)).then((() => {
					e();
				}));
			}));
		}(this, (() => this.tn())) : this.tn(), q(this.config._onCapture) && this.config._onCapture !== Ea && (fi.warn("onCapture is deprecated. Please use `before_send` instead"), this.on("eventCaptured", ((t) => this.config._onCapture(t.event, t)))), this.config.ip && fi.warn("The `ip` config option has NO EFFECT AT ALL and has been deprecated. Use a custom transformation or \"Discard IP data\" project setting instead. See https://posthog.com/tutorials/web-redact-properties#hiding-customer-ip-address for more information."), this.config.disableDeviceModel || function() {
			return ea.apply(this, arguments);
		}().then(((t) => {
			t && this.register({ [yi]: t });
		})).catch(Ea), this;
	}
	Xi(t) {
		var e;
		var i;
		var r;
		var s;
		var n;
		var o;
		var a;
		var l;
		var u = performance.now();
		var h = _({}, Ma.__defaultExtensionClasses, this.config.__extensionClasses);
		var d = [];
		h.featureFlags && this.Di.push(this.featureFlags = null !== (e = this.featureFlags) && void 0 !== e ? e : new h.featureFlags(this)), h.exceptions && this.Di.push(this.exceptions = null !== (i = this.exceptions) && void 0 !== i ? i : new h.exceptions(this)), h.historyAutocapture && this.Di.push(this.historyAutocapture = new h.historyAutocapture(this)), h.tracingHeaders && this.Di.push(this.tracingHeaders = new h.tracingHeaders(this)), h.siteApps && this.Di.push(this.siteApps = new h.siteApps(this)), h.sessionRecording && !t && this.Di.push(this.sessionRecording = new h.sessionRecording(this)), this.config.disable_scroll_properties || d.push((() => {
			this.scrollManager.startMeasuringScrollPosition();
		})), h.autocapture && this.Di.push(this.autocapture = new h.autocapture(this)), h.surveys && this.Di.push(this.surveys = null !== (r = this.surveys) && void 0 !== r ? r : new h.surveys(this)), h.logs && this.Di.push(this.logs = null !== (s = this.logs) && void 0 !== s ? s : new h.logs(this)), h.metrics && this.Di.push(this.metrics = null !== (n = this.metrics) && void 0 !== n ? n : new h.metrics(this)), h.conversations && this.Di.push(this.conversations = null !== (o = this.conversations) && void 0 !== o ? o : new h.conversations(this)), h.productTours && this.Di.push(this.productTours = new h.productTours(this)), h.heatmaps && this.Di.push(this.heatmaps = new h.heatmaps(this)), h.webVitalsAutocapture && this.Di.push(this.webVitalsAutocapture = new h.webVitalsAutocapture(this)), h.exceptionObserver && this.Di.push(this.exceptionObserver = new h.exceptionObserver(this)), h.deadClicksAutocapture && this.Di.push(this.deadClicksAutocapture = new h.deadClicksAutocapture(this, Gs)), h.toolbar && this.Di.push(this.toolbar = null !== (a = this.toolbar) && void 0 !== a ? a : new h.toolbar(this)), h.experiments && this.Di.push(this.experiments = null !== (l = this.experiments) && void 0 !== l ? l : new h.experiments(this)), this.Di.forEach(((t) => {
			t.initialize && d.push((() => {
				null == t.initialize || t.initialize();
			}));
		})), d.push((() => {
			if (this.en) {
				var t = this.en;
				this.en = void 0, this.Rr(t);
			}
		})), this.rn(d, u);
	}
	rn(t, e) {
		for (; t.length > 0;) {
			if (this.config.__preview_deferred_init_extensions && performance.now() - e >= 30 && t.length > 0) return void setTimeout((() => {
				this.rn(t, e);
			}), 0);
			var i = t.shift();
			if (i) try {
				i();
			} catch (t) {
				fi.error("Error initializing extension:", t);
			}
		}
		var r = Math.round(performance.now() - e);
		this.register_for_session({
			[cr]: this.config.__preview_deferred_init_extensions ? "deferred" : "synchronous",
			[fr]: r
		}), this.config.__preview_deferred_init_extensions && fi.info("PostHog extensions initialized (" + r + "ms)");
	}
	Rr(t) {
		var e;
		if (!r || !r.body) return fi.info("document not ready yet, trying again in 500 milliseconds..."), void setTimeout((() => {
			this.Rr(t);
		}), 500);
		this.config.__preview_deferred_init_extensions && (this.en = t), this.nn = t, this.compression = void 0, t.supportedCompression && !this.config.disable_compression && (this.compression = D(t.supportedCompression, Jn.GZipJS) ? Jn.GZipJS : D(t.supportedCompression, Jn.Base64) ? Jn.Base64 : void 0), null != (e = t.analytics) && e.endpoint && (this.analyticsDefaultEndpoint = t.analytics.endpoint), this.set_config({ person_profiles: this.zi ? this.zi : wr }), this.Di.forEach(((e) => null == e.onRemoteConfig ? void 0 : e.onRemoteConfig(t)));
	}
	tn() {
		try {
			this.config.loaded(this);
		} catch (t) {
			fi.critical("`loaded` function failed", t);
		}
		if (this.sn(), this.config.internal_or_test_user_hostname && null != s && s.hostname) {
			var t = s.hostname;
			var e = this.config.internal_or_test_user_hostname;
			("string" == typeof e ? t === e : e.test(t)) && this.setInternalOrTestUser();
		}
		this.config.capture_pageview && setTimeout((() => {
			(this.consent.isOptedIn() || this.qi()) && this.an();
		}), 1), this.ln = new Gn(this), this.ln.load();
	}
	sn() {
		var t;
		this.is_capturing() && this.config.request_batching && (null == (t = this.Ji) || t.enable());
	}
	_dom_loaded() {
		this.is_capturing() && Rr(this.__request_queue, ((t) => this.Ki(t))), this.__request_queue = [], this.sn();
	}
	_handle_unload() {
		var t;
		var e;
		var i;
		var r;
		var s;
		null == (t = this.surveys) || null == t.handlePageUnload || t.handlePageUnload(), null == (e = this.metrics) || e.flush("sendBeacon"), this.config.request_batching ? (this.un() && this.capture(kr), null == (i = this.logs) || i.flushLogs("sendBeacon"), null == (r = this.Ji) || r.unload(), null == (s = this.Yi) || s.unload()) : this.un() && this.capture(kr, null, { transport: "sendBeacon" });
	}
	_send_request(t) {
		this.__loaded ? Ra ? this.__request_queue.push(t) : this.rateLimiter.isServerRateLimited(t.batchKey) ? t.fireCallbackOnDrop && (null == t.callback || t.callback({ statusCode: 429 })) : (t.transport = t.transport || this.config.api_transport, t.headers = _({}, this.config.request_headers, t.headers), t.compression = "best-available" === t.compression ? this.compression : t.compression, (W(this.config.disable_beacon) ? this.config.__preview_disable_beacon : this.config.disable_beacon) && (t.disableTransport = ["sendBeacon"]), t.fetchOptions = t.fetchOptions || this.config.fetch_options, ((t) => {
			var e;
			var i;
			var r;
			var s = _({}, t);
			s.timeout = s.timeout || 6e4;
			var n = null !== (e = s.transport) && void 0 !== e ? e : "fetch";
			"sendBeacon" === n && W(s.compression) && s.data && (s.compression = Jn.Base64), s.url = zo(s.url, s.compression);
			var o = Ho.filter(((t) => !s.disableTransport || !t.transport || !s.disableTransport.includes(t.transport)));
			var a = null !== (i = null == (r = function(t, e) {
				for (var i = 0; t.length > i; i++) if (t[i].transport === n) return t[i];
			}(o)) ? void 0 : r.method) && void 0 !== i ? i : o[0].method;
			if (!a) throw new Error("No available transport method");
			"sendBeacon" !== n && s.data && s.compression === Jn.GZipJS && l && "undefined" != typeof Promise && !Oo ? No(s).then(((t) => {
				a(t);
			})).catch(((e) => {
				if (O(e)) return Oo = !0, void a(_({}, s, {
					compression: void 0,
					url: zo(t.url, void 0)
				}));
				((t) => {
					if (!t || "object" != typeof t) return !1;
					var e = "name" in t ? String(t.name) : "";
					return O(t) || e === T;
				})(e) && (Oo = !0), a(s);
			})) : a(s);
		})(_({}, t, { callback: (e) => {
			var i;
			var r;
			this.rateLimiter.checkForLimiting(e), 400 > e.statusCode || null == (i = (r = this.config).on_request_error) || i.call(r, e), null == t.callback || t.callback(e);
		} }))) : t.fireCallbackOnDrop && (null == t.callback || t.callback({ statusCode: 0 }));
	}
	Ki(t) {
		this.Yi ? this.Yi.retriableRequest(t) : this._send_request(t);
	}
	_execute_array(t) {
		wa++;
		try {
			var e;
			var i = [];
			var r = [];
			var s = [];
			Rr(t, ((t) => {
				if (t) if (H(e = t[0])) s.push(t);
				else if (q(t)) try {
					t.call(this);
				} catch (e) {
					fi.error("Error executing queued PostHog call", t, e);
				}
				else H(t) && "alias" === e ? i.push(t) : H(t) && -1 !== e.indexOf("capture") && q(this[e]) ? s.push(t) : r.push(t);
			}));
			var n = function(t, e) {
				Rr(t, (function(t) {
					try {
						if (H(t[0])) {
							var i = e;
							Pr(t, (function(t) {
								i = i[t[0]].apply(i, t.slice(1));
							}));
						} else e[t[0]].apply(e, t.slice(1));
					} catch (e) {
						fi.error("Error executing queued PostHog call", t, e);
					}
				}));
			};
			n(i, this), n(r, this), n(s, this);
		} finally {
			wa--;
		}
	}
	push(t) {
		if (wa > 0 && H(t) && J(t[0])) {
			var e = Ma.prototype[t[0]];
			q(e) && e.apply(this, t.slice(1));
		} else this._execute_array([t]);
	}
	capture(t, e, i) {
		var r;
		var s;
		var n;
		var o;
		var a;
		if (this.__loaded && this.persistence && this.sessionPersistence && this.Ji) {
			if (this.is_capturing()) if (!W(t) && J(t)) {
				var l = !this.config.opt_out_useragent_filter && this._is_bot();
				if (!l || this.config.__preview_capture_bot_pageviews) {
					var u = null != i && i.skip_client_rate_limiting ? void 0 : this.rateLimiter.clientRateLimitContext();
					if (null == u || !u.isRateLimited) {
						null != e && e.$current_url && !J(null == e ? void 0 : e.$current_url) && (fi.error("Invalid `$current_url` property provided to `posthog.capture`. Input must be a string. Ignoring provided value."), null == e || delete e.$current_url), "$exception" !== t || null != i && i.hn || fi.warn("Using `posthog.capture('$exception')` is unreliable because it does not attach required metadata. Use `posthog.captureException(error)` instead, which attaches required metadata automatically."), this.sessionPersistence.update_search_keyword(), this.config.save_campaign_params && this.sessionPersistence.update_campaign_params(), this.config.save_referrer && this.sessionPersistence.update_referrer_info(), (this.config.save_campaign_params || this.config.save_referrer) && this.persistence.set_initial_person_info();
						var h = /* @__PURE__ */ new Date();
						var d = (null == i ? void 0 : i.timestamp) || h;
						var v = ge(null == i ? void 0 : i.uuid, qr);
						var c = {
							uuid: v,
							event: t,
							properties: this.calculateEventProperties(t, e || {}, d, v)
						};
						t === Sr && this.config.__preview_capture_bot_pageviews && l && (c.event = "$bot_pageview", c.properties.$browser_type = "bot"), u && (c.properties.$lib_rate_limit_remaining_tokens = u.remainingTokens), null != i && i.$set && (c.$set = null == i ? void 0 : i.$set);
						var f = null == i ? void 0 : i.$unset;
						f && (c.$unset = f);
						var p;
						var g;
						var m;
						var b = this.dn(null == i ? void 0 : i.$set_once, t !== $r, t === Tr);
						if (b && (c.$set_once = b), null != i && i._noTruncate || (s = this.config.properties_string_max_length, n = c, o = (t) => J(t) ? t.slice(0, s) : t, a = /* @__PURE__ */ new Set(), c = function t(e, i) {
							return e !== Object(e) ? o ? o(e) : e : a.has(e) ? void 0 : (a.add(e), H(e) ? (r = [], Rr(e, ((e) => {
								r.push(t(e));
							}))) : (r = {}, Pr(e, ((e, i) => {
								a.has(e) || (r[i] = t(e, i));
							}))), r);
							var r;
						}(n)), c.timestamp = d, W(null == i ? void 0 : i.timestamp) || (c.properties.$event_time_override_provided = !0, c.properties.$event_time_override_system_time = h), t === Nn.DISMISSED || t === Nn.SENT) {
							var y = null == e ? void 0 : e[Un.SURVEY_ID];
							var w = null == e ? void 0 : e[Un.SURVEY_ITERATION];
							fa({
								id: y,
								current_iteration: w
							}), c.$set = _({}, c.$set, { [(p = {
								id: y,
								current_iteration: w
							}, g = t === Nn.SENT ? "responded" : "dismissed", m = "$survey_" + g + "/" + p.id, p.current_iteration && p.current_iteration > 0 && (m = "$survey_" + g + "/" + p.id + "/" + p.current_iteration), m)]: !0 });
						} else t === Nn.SHOWN && (c.$set = _({}, c.$set, { [Un.SURVEY_LAST_SEEN_DATE]: (/* @__PURE__ */ new Date()).toISOString() }));
						if (t === Bn.SHOWN) {
							var E = null == e ? void 0 : e[zn.TOUR_TYPE];
							E && (c.$set = _({}, c.$set, { [zn.TOUR_LAST_SEEN_DATE + "/" + E]: (/* @__PURE__ */ new Date()).toISOString() }));
						}
						var x = _({}, c.properties.$set, c.$set);
						if (G(x) || this.setPersonPropertiesForFlags(x), !Q(this.config.before_send)) {
							var S = this.Rt(c);
							if (!S) return;
							(c = S).uuid = ge(c.uuid, qr);
						}
						this.Hi.emit("eventCaptured", c);
						var k = {
							method: "POST",
							url: null !== (r = null == i ? void 0 : i._url) && void 0 !== r ? r : this.requestRouter.endpointFor("api", this.analyticsDefaultEndpoint),
							data: c,
							compression: "best-available",
							batchKey: null == i ? void 0 : i._batchKey,
							transport: null == i ? void 0 : i.transport
						};
						return !this.config.request_batching || i && (null == i || !i._batchKey) || null != i && i.send_instantly ? this.Ki(k) : this.Ji.enqueue(k), c;
					}
					fi.critical("This capture call is ignored due to client rate limiting.");
				}
			} else fi.error("No event name provided to posthog.capture");
		} else fi.uninitializedWarning("posthog.capture");
	}
	_addCaptureHook(t) {
		return this.on("eventCaptured", ((e) => t(e.event, e)));
	}
	calculateEventProperties(e, i, n, o, a) {
		if (n = n || /* @__PURE__ */ new Date(), !this.persistence || !this.sessionPersistence) return i;
		var l = a ? void 0 : this.persistence.remove_event_timer(e);
		var h = _({}, i);
		if (h.token = this.config.token, h.$config_defaults = this.config.defaults, this.qi() && (h.$cookieless_mode = !0), "$snapshot" === e) {
			var d = _({}, this.persistence.properties(), this.sessionPersistence.properties());
			return h.distinct_id = d.distinct_id, (!J(h.distinct_id) && !X(h.distinct_id) || K(h.distinct_id)) && fi.error("Invalid distinct_id for replay event. This indicates a bug in your implementation"), h;
		}
		var v;
		var f = function(e, i, r, n) {
			var o;
			var a;
			var l;
			var h;
			if (void 0 === n && (n = !1), !u) return {};
			var d;
			var v;
			var f;
			var p;
			var _;
			var g;
			var m;
			var b;
			var y;
			var w = e ? [...dn, ...i || []] : [];
			var E = function(t) {
				for (var e = 0; fe.length > e; e++) {
					var i = fe[e];
					var r = i[1];
					var s = i[0].exec(t);
					var n = s && (q(r) ? r(s, t) : r);
					if (n) return n;
				}
				return ["", ""];
			}(u);
			var x = null != (d = "undefined" != typeof navigator ? navigator : void 0) && d.brave ? { brave: !0 } : {};
			var S = { detectGoogleSearchApp: r };
			var k = Or(Ar({
				$os: E[0],
				$os_version: E[1],
				$browser: de(u, navigator.vendor, x, S),
				$device: pe(u),
				$device_type: (f = u, p = {
					userAgentDataPlatform: null == (o = navigator) || null == (o = o.userAgentData) ? void 0 : o.platform,
					maxTouchPoints: null == (a = navigator) ? void 0 : a.maxTouchPoints,
					screenWidth: null == t || null == (l = t.screen) ? void 0 : l.width,
					screenHeight: null == t || null == (h = t.screen) ? void 0 : h.height,
					devicePixelRatio: null == t ? void 0 : t.devicePixelRatio
				}, y = pe(f), y === gt || y === _t || "Kobo" === y || "Kindle Fire" === y || y === Wt ? pt : y === Dt || y === Ut || y === Nt || y === qt ? "Console" : y === bt ? "Wearable" : y ? vt : "Android" === (null == p ? void 0 : p.userAgentDataPlatform) && (null !== (_ = null == p ? void 0 : p.maxTouchPoints) && void 0 !== _ ? _ : 0) > 0 ? 600 > Math.min(null !== (g = null == p ? void 0 : p.screenWidth) && void 0 !== g ? g : 0, null !== (m = null == p ? void 0 : p.screenHeight) && void 0 !== m ? m : 0) / (null !== (b = null == p ? void 0 : p.devicePixelRatio) && void 0 !== b ? b : 1) ? vt : pt : "Desktop"),
				$timezone: xn(),
				$timezone_offset: Sn()
			}), {
				$current_url: on(n ? me(null == s ? void 0 : s.href) : null == s ? void 0 : s.href, w, cn),
				$host: null == s ? void 0 : s.host,
				$pathname: null == s ? void 0 : s.pathname,
				$raw_user_agent: u.length > 1e3 ? u.substring(0, 997) + "..." : u,
				$browser_version: ce(u, navigator.vendor, x, S),
				$browser_language: mn(),
				$browser_language_prefix: (v = mn(), "string" == typeof v ? v.split("-")[0] : void 0),
				$screen_height: null == t ? void 0 : t.screen.height,
				$screen_width: null == t ? void 0 : t.screen.width,
				$viewport_height: null == t ? void 0 : t.innerHeight,
				$viewport_width: null == t ? void 0 : t.innerWidth,
				$lib: c.LIB_NAME,
				$lib_version: c.LIB_VERSION,
				$insert_id: Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10),
				$time: Date.now() / 1e3
			});
			return c.SDK_DIST_CHANNEL && (k.$sdk_dist_channel = c.SDK_DIST_CHANNEL), k;
		}(this.config.mask_personal_data_properties, this.config.custom_personal_data_properties, this.config.detect_google_search_app, this.config.disable_capture_url_hashes);
		if (this.sessionManager) {
			var p = this.sessionManager.checkAndGetSessionAndWindowId(a, n.getTime());
			var g = p.windowId;
			h.$session_id = p.sessionId, h.$window_id = g;
		}
		this.sessionPropsManager && Or(h, this.sessionPropsManager.getSessionProps());
		try {
			var m;
			this.sessionRecording && Or(h, this.sessionRecording.sdkDebugProperties), h.$sdk_debug_retry_queue_size = null == (m = this.Yi) ? void 0 : m.length;
		} catch (t) {
			h.$sdk_debug_error_capturing_properties = String(t);
		}
		if (this.requestRouter.region === aa && (h.$lib_custom_api_host = this.config.api_host), v = e !== Sr || a ? e !== kr || a ? this.pageViewManager.doEvent() : this.pageViewManager.doPageLeave(n) : this.pageViewManager.doPageView(n, o), h = Or(h, v), e === Sr && r && (h.title = r.title), !W(l)) {
			var b = n.getTime() - l;
			h.$duration = parseFloat((b / 1e3).toFixed(3));
		}
		u && this.config.opt_out_useragent_filter && (h.$browser_type = this._is_bot() ? "bot" : "browser"), (h = Or({}, f, this.persistence.properties(), this.sessionPersistence.properties(), h)).$is_identified = this._isIdentified(), H(this.config.property_denylist) ? Pr(this.config.property_denylist, (function(t) {
			delete h[t];
		})) : fi.error(Ta + this.config.property_denylist + " or property_blacklist config: " + this.config.property_blacklist);
		var y = this.config.sanitize_properties;
		y && (fi.error(ka), h = y(h, e));
		var w = this.cn();
		return h.$process_person_profile = w, w && !a && this.vn("_calculate_event_properties"), h;
	}
	dn(t, e, i) {
		var r;
		if (void 0 === e && (e = !0), void 0 === i && (i = !1), !this.persistence || !this.cn()) return t;
		if (this.ji && !i) return t;
		var o = Or({}, this.persistence.get_initial_props(), (null == (r = this.sessionPropsManager) ? void 0 : r.getSetOnceProps()) || {}, t || {});
		var a = this.config.sanitize_properties;
		return a && (fi.error(ka), o = a(o, "$set_once")), e && (this.ji = !0), G(o) ? void 0 : o;
	}
	register(t, e) {
		var i;
		null == (i = this.persistence) || i.register(t, e);
	}
	register_once(t, e, i) {
		var r;
		null == (r = this.persistence) || r.register_once(t, e, i);
	}
	register_for_session(t) {
		var e;
		null == (e = this.sessionPersistence) || e.register(t);
	}
	unregister(t) {
		var e;
		null == (e = this.persistence) || e.unregister(t);
	}
	unregister_for_session(t) {
		var e;
		null == (e = this.sessionPersistence) || e.unregister(t);
	}
	fn(t, e) {
		this.register({ [t]: e });
	}
	getFeatureFlag(t, e) {
		var i;
		return null == (i = this.featureFlags) ? void 0 : i.getFeatureFlag(t, e);
	}
	getFeatureFlagPayload(t) {
		var e;
		return null == (e = this.featureFlags) ? void 0 : e.getFeatureFlagPayload(t);
	}
	getFeatureFlagResult(t, e) {
		var i;
		return null == (i = this.featureFlags) ? void 0 : i.getFeatureFlagResult(t, e);
	}
	getAllFeatureFlags() {
		var t;
		var e;
		return null !== (t = null == (e = this.featureFlags) ? void 0 : e.getAllFeatureFlags()) && void 0 !== t ? t : [];
	}
	isFeatureEnabled(t, e) {
		var i;
		return null == (i = this.featureFlags) ? void 0 : i.isFeatureEnabled(t, e);
	}
	reloadFeatureFlags() {
		var t;
		null == (t = this.featureFlags) || t.reloadFeatureFlags();
	}
	updateFlags(t, e, i) {
		var r;
		null == (r = this.featureFlags) || r.updateFlags(t, e, i);
	}
	updateEarlyAccessFeatureEnrollment(t, e, i) {
		var r;
		null == (r = this.featureFlags) || r.updateEarlyAccessFeatureEnrollment(t, e, i);
	}
	getEarlyAccessFeatures(t, e, i) {
		var r;
		return void 0 === e && (e = !1), null == (r = this.featureFlags) ? void 0 : r.getEarlyAccessFeatures(t, e, i);
	}
	on(t, e) {
		return this.Hi.on(t, e);
	}
	onFeatureFlags(t) {
		return this.featureFlags ? this.featureFlags.onFeatureFlags(t) : (t([], {}, { errorsLoading: !0 }), () => {});
	}
	onSurveysLoaded(t) {
		return this.surveys ? this.surveys.onSurveysLoaded(t) : (t([], {
			isLoaded: !1,
			error: Sa
		}), () => {});
	}
	onSessionId(t) {
		var e;
		var i;
		return null !== (e = null == (i = this.sessionManager) ? void 0 : i.onSessionId(t)) && void 0 !== e ? e : () => {};
	}
	getSurveys(t, e) {
		void 0 === e && (e = !1), this.surveys ? this.surveys.getSurveys(t, e) : t([], {
			isLoaded: !1,
			error: Sa
		});
	}
	getActiveMatchingSurveys(t, e) {
		void 0 === e && (e = !1), this.surveys ? this.surveys.getActiveMatchingSurveys(t, e) : t([], {
			isLoaded: !1,
			error: Sa
		});
	}
	renderSurvey(t, e) {
		var i;
		null == (i = this.surveys) || i.renderSurvey(t, e);
	}
	displaySurvey(t, e) {
		var i;
		void 0 === e && (e = _a), null == (i = this.surveys) || i.displaySurvey(t, e);
	}
	cancelPendingSurvey(t) {
		var e;
		null == (e = this.surveys) || e.cancelPendingSurvey(t);
	}
	canRenderSurvey(t) {
		var e;
		var i;
		return null !== (e = null == (i = this.surveys) ? void 0 : i.canRenderSurvey(t)) && void 0 !== e ? e : {
			visible: !1,
			disabledReason: Sa
		};
	}
	canRenderSurveyAsync(t, e) {
		var i;
		var r;
		return void 0 === e && (e = !1), null !== (i = null == (r = this.surveys) ? void 0 : r.canRenderSurveyAsync(t, e)) && void 0 !== i ? i : Promise.resolve({
			visible: !1,
			disabledReason: Sa
		});
	}
	pn(t) {
		return !t || K(t) ? (fi.critical("Unique user id has not been set in posthog.identify"), !1) : t === vr ? (fi.critical("The string \"" + t + "\" was set in posthog.identify which indicates an error. This ID is only used as a sentinel value."), !1) : !["distinct_id", "distinctid"].includes(t.toLowerCase()) && !["undefined", "null"].includes(t.toLowerCase()) || (fi.critical("The string \"" + t + "\" was set in posthog.identify which indicates an error. This ID should be unique to the user and not a hardcoded string."), !1);
	}
	identify(t, e, i) {
		if (!this.__loaded || !this.persistence) return fi.uninitializedWarning("posthog.identify");
		if (X(t) && (t = t.toString(), fi.warn("The first argument to posthog.identify was a number, but it should be a string. It has been converted to a string.")), this.pn(t) && this.vn("posthog.identify")) {
			var r = this.get_distinct_id();
			this.register({ $user_id: t }), this.get_property(bi) || this.register_once({
				$had_persisted_distinct_id: !0,
				$device_id: r
			}, ""), t !== r && t !== this.get_property(wi) && (this.unregister(wi), this.register({ distinct_id: t }));
			var s;
			var n = (this.persistence.get_property(sr) || br) === br;
			t !== r && n ? (this.persistence.set_property(sr, yr), this.setPersonPropertiesForFlags({
				$set: e || {},
				$set_once: i || {}
			}, !1), this.capture(Tr, {
				distinct_id: t,
				$anon_distinct_id: r
			}, {
				$set: e || {},
				$set_once: i || {}
			}), this.Vi = ra(t, e, i), null == (s = this.featureFlags) || s.setAnonymousDistinctId(r)) : (e || i) && this.setPersonProperties(e, i), t !== r && (this.reloadFeatureFlags(), this.unregister(tr));
		}
	}
	setPersonProperties(t, e) {
		if ((t || e) && this.vn("posthog.setPersonProperties")) {
			var i = ra(this.get_distinct_id(), t, e);
			this.Vi !== i ? (this.setPersonPropertiesForFlags({
				$set: t || {},
				$set_once: e || {}
			}, !0), this.capture("$set", {
				$set: t || {},
				$set_once: e || {}
			}), this.Vi = i) : fi.info("A duplicate setPersonProperties call was made with the same properties. It has been ignored.");
		}
	}
	unsetPersonProperties(t) {
		var e;
		var i = (H(t) ? t : [t]).filter(((t) => J(t) && t.length > 0));
		0 !== i.length && this.vn("posthog.unsetPersonProperties") && (null == (e = this.featureFlags) || e.unsetPersonPropertiesForFlags(i, !0), this.capture("$set", { $unset: i }), this.Vi = null);
	}
	group(t, e, i) {
		if (t && e) {
			var r = this.getGroups();
			var s = r[t] !== e;
			if (s && this.resetGroupPropertiesForFlags(t), this.register({ $groups: _({}, r, { [t]: e }) }), s || i) {
				var n = {
					$group_type: t,
					$group_key: e
				};
				i && (n.$group_set = i), this.capture($r, n);
			}
			i && this.setGroupPropertiesForFlags({ [t]: i }), s && !i && this.reloadFeatureFlags();
		} else fi.error("posthog.group requires a group type and group key");
	}
	resetGroups() {
		this.register({ $groups: {} }), this.resetGroupPropertiesForFlags(), this.reloadFeatureFlags();
	}
	setPersonPropertiesForFlags(t, e) {
		var i;
		void 0 === e && (e = !0), null == (i = this.featureFlags) || i.setPersonPropertiesForFlags(t, e);
	}
	resetPersonPropertiesForFlags(t) {
		var e;
		void 0 === t && (t = !0), null == (e = this.featureFlags) || e.resetPersonPropertiesForFlags(t);
	}
	setGroupPropertiesForFlags(t, e) {
		var i;
		void 0 === e && (e = !0), this.vn("posthog.setGroupPropertiesForFlags") && (null == (i = this.featureFlags) || i.setGroupPropertiesForFlags(t, e));
	}
	resetGroupPropertiesForFlags(t) {
		var e;
		null == (e = this.featureFlags) || e.resetGroupPropertiesForFlags(t);
	}
	reset(t) {
		var e;
		var i;
		var r;
		var s;
		var n;
		var o;
		var a;
		var l;
		var u;
		var h;
		if (fi.info("reset"), !this.__loaded) return fi.uninitializedWarning("posthog.reset");
		var d;
		var v = this.get_property(bi);
		var c = this.get_property(yi);
		var f = this.get_property(Ci);
		if (this.consent.reset(), null == (e = this.persistence) || e.clear(), null == (i = this.sessionPersistence) || i.clear(), W(f) || null == (d = this.persistence) || d.register({ [Ci]: f }), null == (r = this.surveys) || r.reset(), null == (s = this.ln) || s.stop(), null == (n = this.featureFlags) || n.reset(), null == (o = this.conversations) || o.reset(), null == (a = this.logs) || a.reset(), null == (l = this.metrics) || l.reset(), null == (u = this.persistence) || u.set_property(sr, br), null == (h = this.sessionManager) || h.resetSessionId(), this.Vi = null, this.config.cookieless_mode === mr) this.register_once({
			distinct_id: vr,
			$device_id: null
		}, "");
		else {
			var p = this.config.get_device_id(qr());
			this.register_once({
				distinct_id: p,
				$device_id: t ? p : v
			}, ""), t || W(c) || this.register({ [yi]: c });
		}
		this.register({ $last_posthog_reset: (/* @__PURE__ */ new Date()).toISOString() }, 1), delete this.config.identity_distinct_id, delete this.config.identity_hash, this.reloadFeatureFlags();
	}
	shutdown(t) {
		var e = this;
		return p((function* () {
			var t;
			var i;
			var r;
			var s;
			var n;
			e.__loaded ? (null == (t = e.logs) || t.flushLogs("sendBeacon"), null == (i = e.metrics) || i.flush("sendBeacon"), null == (r = e.Ji) || r.unload(), null == (s = e.Yi) || s.unload(), null == (n = e.featureFlags) || n.destroy()) : fi.uninitializedWarning("posthog.shutdown");
		}))();
	}
	setIdentity(t, e) {
		var i;
		this.config.identity_distinct_id = t, this.config.identity_hash = e, this.alias(t), null == (i = this.conversations) || i.gn();
	}
	clearIdentity() {
		var t;
		delete this.config.identity_distinct_id, delete this.config.identity_hash, null == (t = this.conversations) || t.mn();
	}
	get_distinct_id() {
		return this.get_property("distinct_id");
	}
	getGroups() {
		return this.get_property("$groups") || {};
	}
	get_session_id() {
		var t;
		var e;
		return null !== (t = null == (e = this.sessionManager) ? void 0 : e.checkAndGetSessionAndWindowId(!0).sessionId) && void 0 !== t ? t : "";
	}
	get_session_replay_url(t) {
		if (!this.sessionManager) return "";
		var e = this.sessionManager.checkAndGetSessionAndWindowId(!0);
		var i = e.sessionStartTimestamp;
		var r = this.requestRouter.endpointFor("ui", "/project/" + this.config.token + "/replay/" + e.sessionId);
		if (null != t && t.withTimestamp && i) {
			var s;
			var n = null !== (s = t.timestampLookBack) && void 0 !== s ? s : 10;
			if (!i) return r;
			r += "?t=" + Math.max(Math.floor(((/* @__PURE__ */ new Date()).getTime() - i) / 1e3) - n, 0);
		}
		return r;
	}
	alias(t, e) {
		return t === this.get_property(mi) ? (fi.critical("Attempting to create alias for existing People user - aborting."), -2) : this.vn("posthog.alias") ? (W(e) && (e = this.get_distinct_id()), t !== e ? (this.fn(wi, t), this.capture("$create_alias", {
			alias: t,
			distinct_id: e
		})) : (fi.warn("alias matches current distinct_id - skipping api call."), this.identify(t), -1)) : void 0;
	}
	set_config(t) {
		var e = _({}, this.config);
		if (V(t)) {
			var i;
			var r;
			var s;
			var n;
			var o;
			var a;
			var l;
			var u;
			var h;
			var d;
			var v;
			Or(this.config, Ia(t));
			var f = this.Qi();
			null == (i = this.persistence) || i.update_config(this.config, e, f), this.sessionPersistence = "sessionStorage" === this.config.persistence || "memory" === this.config.persistence ? this.persistence : new Rn(_({}, this.config, { persistence: "sessionStorage" }), f, !1);
			var p = this.Wi(this.config.debug);
			tt(p) && (this.config.debug = p), tt(this.config.debug) && (this.config.debug ? (c.DEBUG = !0, Yr.N() && Yr.q("ph_debug", !0), fi.info("set_config", {
				config: t,
				oldConfig: e,
				newConfig: _({}, this.config)
			})) : (c.DEBUG = !1, Yr.N() && Yr.P("ph_debug"))), null == (r = this.exceptionObserver) || r.onConfigChange(), null == (s = this.exceptions) || s.onConfigChange(), null == (n = this.sessionRecording) || n.startIfEnabledOrStop(), null == (o = this.tracingHeaders) || o.startIfEnabledOrStop(), null == (a = this.autocapture) || a.startIfEnabled(), null == (l = this.heatmaps) || l.startIfEnabled(), null == (u = this.exceptionObserver) || u.startIfEnabledOrStop(), null == (h = this.deadClicksAutocapture) || h.startIfEnabledOrStop(), null == (d = this.surveys) || d.loadIfEnabled(), this.yn(), null == (v = this.externalIntegrations) || v.startIfEnabledOrStop();
		}
	}
	_overrideSDKInfo(t, e) {
		c.LIB_NAME = t, c.LIB_VERSION = e;
	}
	startSessionRecording(t) {
		var e;
		var i;
		var r;
		var s;
		var n;
		var o = !0 === t;
		var a = {
			sampling: o || !(null == t || !t.sampling),
			linked_flag: o || !(null == t || !t.linked_flag),
			url_trigger: o || !(null == t || !t.url_trigger),
			event_trigger: o || !(null == t || !t.event_trigger)
		};
		Object.values(a).some(Boolean) && (null == (e = this.sessionManager) || e.checkAndGetSessionAndWindowId(), a.sampling && (null == (i = this.sessionRecording) || i.overrideSampling()), a.linked_flag && (null == (r = this.sessionRecording) || r.overrideLinkedFlag()), a.url_trigger && (null == (s = this.sessionRecording) || s.overrideTrigger("url")), a.event_trigger && (null == (n = this.sessionRecording) || n.overrideTrigger("event")));
		this.set_config({ disable_session_recording: !1 });
	}
	stopSessionRecording() {
		this.set_config({ disable_session_recording: !0 });
	}
	sessionRecordingStarted() {
		var t;
		return !(null == (t = this.sessionRecording) || !t.started);
	}
	captureException(t, e) {
		if (this.exceptions) {
			var i = /* @__PURE__ */ new Error("PostHog syntheticException");
			var r = this.exceptions.buildProperties(t, {
				handled: !0,
				syntheticException: i
			});
			return this.exceptions.sendExceptionEvent(_({}, r, e));
		}
	}
	addExceptionStep(t, e) {
		var i;
		null == (i = this.exceptions) || i.addExceptionStep(t, e);
	}
	captureLog(t) {
		var e;
		null == (e = this.logs) || e.captureLog(t);
	}
	get logger() {
		var t;
		var e;
		return null !== (t = null == (e = this.logs) ? void 0 : e.logger) && void 0 !== t ? t : Ma.bn;
	}
	startExceptionAutocapture(t) {
		this.set_config({ capture_exceptions: null == t || t });
	}
	stopExceptionAutocapture() {
		this.set_config({ capture_exceptions: !1 });
	}
	loadToolbar(t) {
		var e;
		var i;
		return null !== (e = null == (i = this.toolbar) ? void 0 : i.loadToolbar(t)) && void 0 !== e && e;
	}
	get_property(t) {
		var e;
		return null == (e = this.persistence) ? void 0 : e.props[t];
	}
	getSessionProperty(t) {
		var e;
		return null == (e = this.sessionPersistence) ? void 0 : e.props[t];
	}
	toString() {
		var t;
		var e = null !== (t = this.config.name) && void 0 !== t ? t : $a;
		return e !== $a && (e = $a + "." + e), e;
	}
	_isIdentified() {
		var t;
		var e;
		return (null == (t = this.persistence) ? void 0 : t.get_property(sr)) === yr || (null == (e = this.sessionPersistence) ? void 0 : e.get_property(sr)) === yr;
	}
	cn() {
		var t;
		var e;
		return !("never" === this.config.person_profiles || this.config.person_profiles === wr && !this._isIdentified() && G(this.getGroups()) && (null == (t = this.persistence) || null == (t = t.props) || !t[wi]) && (null == (e = this.persistence) || null == (e = e.props) || !e[hr]));
	}
	un() {
		return !0 === this.config.capture_pageleave || "if_capture_pageview" === this.config.capture_pageleave && (!0 === this.config.capture_pageview || "history_change" === this.config.capture_pageview);
	}
	createPersonProfile() {
		this.cn() || this.vn("posthog.createPersonProfile") && this.setPersonProperties({}, {});
	}
	setInternalOrTestUser() {
		this.vn("posthog.setInternalOrTestUser") && this.setPersonProperties({ $internal_or_test_user: !0 });
	}
	vn(t) {
		return "never" === this.config.person_profiles ? (fi.error(t + " was called, but process_person is set to \"never\". This call will be ignored."), !1) : (this.fn(hr, !0), !0);
	}
	Qi() {
		if ("always" === this.config.cookieless_mode) return !0;
		var t = this.consent.isOptedOut();
		return this.config.disable_persistence || t && !(!this.config.opt_out_persistence_by_default && this.config.cookieless_mode !== gr);
	}
	yn() {
		var t;
		var e;
		var i;
		var r;
		var s = this.Qi();
		return (null == (t = this.persistence) ? void 0 : t.sr) !== s && (null == (i = this.persistence) || i.set_disabled(s)), (null == (e = this.sessionPersistence) ? void 0 : e.sr) !== s && (null == (r = this.sessionPersistence) || r.set_disabled(s)), s;
	}
	opt_in_capturing(t) {
		var e;
		if (this.config.cookieless_mode !== mr) {
			if (this.qi()) {
				var i;
				var r;
				var s;
				var n;
				var o;
				this.reset(!0), null == (i = this.sessionManager) || i.destroy(), null == (r = this.pageViewManager) || r.destroy(), this.sessionManager = new Zo(this), this.pageViewManager = new Xs(this), this.persistence && (this.sessionPropsManager = new Yo(this, this.sessionManager, this.persistence));
				var a;
				var l = null !== (s = null == (n = this.config.__extensionClasses) ? void 0 : n.sessionRecording) && void 0 !== s ? s : null == (o = Ma.__defaultExtensionClasses) ? void 0 : o.sessionRecording;
				l && (this.sessionRecording = this.Ni(this.sessionRecording, new l(this)), this.nn && (null == (a = this.sessionRecording) || null == a.onRemoteConfig || a.onRemoteConfig(this.nn)));
			}
			var u;
			var h;
			this.consent.optInOut(!0), this.yn(), this.sn(), null == (e = this.sessionRecording) || e.startIfEnabledOrStop(), this.config.cookieless_mode == gr && (null == (u = this.surveys) || u.loadIfEnabled()), (W(null == t ? void 0 : t.captureEventName) || null != t && t.captureEventName) && this.capture(null !== (h = null == t ? void 0 : t.captureEventName) && void 0 !== h ? h : "$opt_in", null == t ? void 0 : t.captureProperties, { send_instantly: !0 }), this.config.capture_pageview && this.an();
		} else fi.warn(xa);
	}
	opt_out_capturing() {
		var t;
		var e;
		var i;
		this.config.cookieless_mode !== mr ? (this.config.cookieless_mode === gr && this.consent.isOptedIn() && this.reset(!0), this.consent.optInOut(!1), this.yn(), this.config.cookieless_mode === gr && (this.register({
			distinct_id: vr,
			$device_id: null
		}), null == (t = this.sessionRecording) || t.stopRecording(), this.sessionRecording = void 0, null == (e = this.sessionManager) || e.destroy(), null == (i = this.pageViewManager) || i.destroy(), this.sessionManager = void 0, this.sessionPropsManager = void 0, this.config.capture_pageview && this.an(), this.sn())) : fi.warn(xa);
	}
	has_opted_in_capturing() {
		return this.consent.isOptedIn();
	}
	has_opted_out_capturing() {
		return this.consent.isOptedOut();
	}
	get_explicit_consent_status() {
		var t = this.consent.consent;
		return 1 === t ? "granted" : 0 === t ? "denied" : "pending";
	}
	is_capturing() {
		return this.config.cookieless_mode === mr || (this.config.cookieless_mode === gr ? this.consent.isRejected() || this.consent.isOptedIn() : !this.has_opted_out_capturing());
	}
	clear_opt_in_out_capturing() {
		this.consent.reset(), this.yn();
	}
	_is_bot() {
		return i ? ta(i, this.config.custom_blocked_useragents) : void 0;
	}
	an() {
		r && ("visible" === r.visibilityState ? this.Bi || (this.Bi = !0, this.capture(Sr, { title: r.title }, { send_instantly: !0 }), this.Ui && (r.removeEventListener(Er, this.Ui), this.Ui = null)) : this.Ui || (this.Ui = this.an.bind(this), Nr(r, Er, this.Ui)));
	}
	debug(e) {
		!1 === e ? (t?.console.log("You've disabled debug mode."), this.set_config({ debug: !1 })) : (t?.console.log("You're now in debug mode. All calls to PostHog will be logged in your console.\nYou can disable this with `posthog.debug(false)`."), this.set_config({ debug: !0 }));
	}
	Or() {
		var t;
		var e;
		var i;
		var r;
		var s;
		var n;
		var o = this.Zi || {};
		return "advanced_disable_flags" in o ? !!o.advanced_disable_flags : !1 !== this.config.advanced_disable_flags ? !!this.config.advanced_disable_flags : !0 === this.config.advanced_disable_decide ? (fi.warn("Config field 'advanced_disable_decide' is deprecated. Please use 'advanced_disable_flags' instead. The old field will be removed in a future major version."), !0) : (i = "advanced_disable_decide", r = fi, s = (e = "advanced_disable_flags") in (t = o) && !Q(t[e]), n = i in t && !Q(t[i]), s ? t[e] : !!n && (r && r.warn("Config field '" + i + "' is deprecated. Please use '" + e + "' instead. The old field will be removed in a future major version."), t[i]));
	}
	Rt(t) {
		var e;
		if (Q(this.config.before_send)) return t;
		var i = Object.keys(null !== (e = t.properties) && void 0 !== e ? e : {}).filter(rt);
		var r = H(this.config.before_send) ? this.config.before_send : [this.config.before_send];
		var s = t;
		for (var n of r) {
			if (s = n(s), Q(s)) {
				var o = "Event '" + t.event + "' was rejected in beforeSend function";
				return it(t.event) ? fi.warn(o + ". This can cause unexpected behavior.") : fi.info(o), null;
			}
			s.properties && !G(s.properties) || fi.warn("Event '" + t.event + "' has no properties after beforeSend function, this is likely an error.");
		}
		for (var a of i) if (s.properties && Q(s.properties[a])) return fi.warn("Event '" + t.event + "' had its '" + a + "' property removed in a beforeSend function. This property is required for ingestion, so the event will be dropped."), null;
		return s;
	}
	getPageViewId() {
		var t;
		return null == (t = this.pageViewManager.We) ? void 0 : t.pageViewId;
	}
	captureTraceFeedback(t, e) {
		this.capture("$ai_feedback", {
			$ai_trace_id: String(t),
			$ai_feedback_text: e
		});
	}
	captureTraceMetric(t, e, i) {
		this.capture("$ai_metric", {
			$ai_trace_id: String(t),
			$ai_metric_name: e,
			$ai_metric_value: String(i)
		});
	}
	Wi(t) {
		var e = tt(t) && !t;
		var i = Yr.N() && "true" === Yr.A("ph_debug");
		return !e && (!!i || t);
	}
};
Ma.__defaultExtensionClasses = {}, Ma.bn = (() => {
	var t = () => {};
	return {
		trace: t,
		debug: t,
		info: t,
		warn: t,
		error: t,
		fatal: t
	};
})(), function(t, e) {
	for (var i = 0; e.length > i; i++) t.prototype[e[i]] = Mr(t.prototype[e[i]]);
}(Ma, ["identify"]);
var Aa = class {
	constructor(t) {
		this.disabled = !1 === t;
		var e = V(t) ? t : {};
		this.thresholdPx = e.threshold_px || 30, this.timeoutMs = e.timeout_ms || 1e3, this.clickCount = e.click_count || 3, this.clicks = [];
	}
	isRageClick(t, e, i) {
		if (this.disabled) return !1;
		var r = this.clicks[this.clicks.length - 1];
		if (r && Math.abs(t - r.x) + Math.abs(e - r.y) < this.thresholdPx && this.timeoutMs > i - r.timestamp) {
			if (this.clicks.push({
				x: t,
				y: e,
				timestamp: i
			}), this.clicks.length === this.clickCount) return !0;
		} else this.clicks = [{
			x: t,
			y: e,
			timestamp: i
		}];
		return !1;
	}
};
var Fa = "$copy_autocapture";
var Da = pi("[AutoCapture]");
function Na(t, e) {
	return e.length > t ? e.slice(0, t) + "..." : e;
}
function Ua(t) {
	if (t.previousElementSibling) return t.previousElementSibling;
	var e = t;
	do
		e = e.previousSibling;
	while (e && !ls(e));
	return e;
}
function La(e, i) {
	var r;
	var s;
	var n = i.e;
	var o = i.maskAllElementAttributes;
	var a = i.maskAllText;
	var l = i.elementAttributeIgnoreList;
	var u = i.elementsChainAsString;
	var h = i.disableCaptureUrlHashes;
	if (!ls(e)) return { props: {} };
	for (var d = [e], v = /* @__PURE__ */ new Set([e]), c = e; c.parentNode && !us(c, "body") && vs > d.length;) if (ds(c.parentNode)) {
		var f = c.parentNode.host;
		if (v.has(f)) break;
		v.add(f), d.push(f), c = f;
	} else {
		if (!ls(c.parentNode)) break;
		if (v.has(c.parentNode)) break;
		v.add(c.parentNode), d.push(c.parentNode), c = c.parentNode;
	}
	var p;
	var g;
	var m = [];
	var b = {};
	var y = !1;
	var w = !1;
	if (Pr(d, ((t) => {
		var e = Is(t);
		if (us(t, "a")) {
			var i = t.getAttribute("href");
			y = !!(e && i && Ls(i)) && (h ? me(i) : i);
		}
		D(ps(t), "ph-no-capture") && (w = !0), m.push(function(t, e, i, r, s) {
			void 0 === s && (s = !1);
			var n = t.tagName.toLowerCase();
			var o = { tag_name: n };
			bs.indexOf(n) > -1 && !i && (o.$el_text = "a" === n.toLowerCase() || "button" === n.toLowerCase() ? Na(1024, js(t)) : Na(1024, gs(t)));
			var a = ps(t);
			a.length > 0 && (o.classes = a.filter((function(t) {
				return "" !== t;
			}))), Pr(t.attributes, (function(i) {
				var n;
				if ((!Cs(t) || -1 !== [
					"name",
					"id",
					"class",
					"aria-label"
				].indexOf(i.name)) && (null == r || !r.includes(i.name)) && !e && Ls(i.value) && (!J(n = i.name) || "_ngcontent" !== n.substring(0, 10) && "_nghost" !== n.substring(0, 7))) {
					var a = i.value;
					"class" === i.name && (a = cs(a).join(" ")), o["attr__" + i.name] = Na(1024, "href" === i.name && s ? me(a) : a);
				}
			}));
			for (var l = 1, u = 1, h = t; h = Ua(h);) l++, h.tagName === t.tagName && u++;
			return o.nth_child = l, o.nth_of_type = u, o;
		}(t, o, a, l, h));
		Or(b, function(t) {
			if (!Is(t)) return {};
			var e = {};
			return Pr(t.attributes, (function(t) {
				if (t.name && 0 === t.name.indexOf("data-ph-capture-attribute")) {
					var i = t.name.replace("data-ph-capture-attribute-", "");
					var r = t.value;
					i && r && Ls(r) && (e[i] = r);
				}
			})), e;
		}(t));
	})), w) return {
		props: {},
		explicitNoCapture: w
	};
	if (a || (m[0].$el_text = us(e, "a") || us(e, "button") ? js(e) : gs(e)), y) {
		var E;
		var x;
		m[0].attr__href = y;
		var S = null == (E = sn(y)) ? void 0 : E.host;
		var k = null == t || null == (x = t.location) ? void 0 : x.host;
		S && k && S !== k && (p = y);
	}
	return { props: Or({
		$event_type: n.type,
		$ce_version: 1
	}, u ? {} : { $elements: m }, { $elements_chain: (g = m, function(t) {
		return t.map(((t) => {
			var e;
			var i;
			var r = "";
			if (t.tag_name && (r += t.tag_name), t.attr_class) for (var s of (t.attr_class.sort(), t.attr_class)) r += "." + s.replace(/"/g, "");
			var n = _({}, t.text ? { text: t.text } : {}, {
				"nth-child": null !== (e = t.nth_child) && void 0 !== e ? e : 0,
				"nth-of-type": null !== (i = t.nth_of_type) && void 0 !== i ? i : 0
			}, t.href ? { href: t.href } : {}, t.attr_id ? { attr_id: t.attr_id } : {}, t.attributes);
			var o = {};
			return Ir(n).sort(((t, e) => t[0].localeCompare(e[0]))).forEach(((t) => {
				var e = t[1];
				return o[zs(t[0].toString())] = zs(e.toString());
			})), (r += ":") + Ir(o).map(((t) => t[0] + "=\"" + t[1] + "\"")).join("");
		})).join(";");
	}(function(t) {
		return t.map(((t) => {
			var e;
			var i;
			var r = {
				text: null == (e = t.$el_text) ? void 0 : e.slice(0, 400),
				tag_name: t.tag_name,
				href: null == (i = t.attr__href) ? void 0 : i.slice(0, 2048),
				attr_class: Hs(t),
				attr_id: t.attr__id,
				nth_child: t.nth_child,
				nth_of_type: t.nth_of_type,
				attributes: {}
			};
			return Ir(t).filter(((t) => 0 === t[0].indexOf("attr__"))).forEach(((t) => r.attributes[t[0]] = t[1])), r;
		}));
	}(g))) }, null != (r = m[0]) && r.$el_text ? { $el_text: null == (s = m[0]) ? void 0 : s.$el_text } : {}, p && "click" === n.type ? { $external_click_url: p } : {}, b) };
}
var ja = pi("[ExceptionAutocapture]");
var Ba = () => {};
var za = pi("[TracingHeaders]");
var Ha = pi("[Web Vitals]");
var qa = 9e5;
var Va = "disabled";
var Ga = "lazy_loading";
var Wa = "awaiting_config";
var Ja = "missing_config";
pi("[SessionRecording]"), pi("[SessionRecording]");
var Ka = "[SessionRecording]";
var Ya = pi(Ka);
var Qa = pi("[Heatmaps]");
function Xa(t) {
	return V(t) && "clientX" in t && "clientY" in t && X(t.clientX) && X(t.clientY);
}
var Za = pi("[Product Tours]");
var tl = (t) => {
	var e;
	return !t.config.disable_product_tours && !(null == (e = t.persistence) || !e.get_property(Oi));
};
var el = ["$set_once", "$set"];
var il = pi("[SiteApps]");
var rl = "Error while initializing PostHog app with config id ";
function sl(t, e, i) {
	if (Q(t)) return !1;
	switch (i) {
		case "exact": return t === e;
		case "contains":
			var r = e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/_/g, ".").replace(/%/g, ".*");
			return new RegExp(r, "i").test(t);
		case "regex": try {
			return new RegExp(e).test(t);
		} catch (t) {
			return !1;
		}
		default: return !1;
	}
}
var nl = class {
	constructor(t) {
		this._n = new Qo(), this.wn = (t, e) => this.xn(t, e) && this.kn(t, e) && this.Sn(t, e) && this.Cn(t, e), this.xn = (t, e) => null == e || !e.event || (null == t ? void 0 : t.event) === (null == e ? void 0 : e.event), this._instance = t, this.In = /* @__PURE__ */ new Set(), this.Tn = /* @__PURE__ */ new Set();
	}
	init() {
		var t;
		var e;
		W(null == (t = this._instance) ? void 0 : t._addCaptureHook) || null == (e = this._instance) || e._addCaptureHook(((t, e) => {
			this.on(t, e);
		}));
	}
	register(t) {
		var e;
		var i;
		if (!W(null == (e = this._instance) ? void 0 : e._addCaptureHook) && (t.forEach(((t) => {
			var e;
			var i;
			null == (e = this.Tn) || e.add(t), null == (i = t.steps) || i.forEach(((t) => {
				var e;
				null == (e = this.In) || e.add((null == t ? void 0 : t.event) || "");
			}));
		})), null != (i = this._instance) && i.autocapture)) {
			var r;
			var s = /* @__PURE__ */ new Set();
			t.forEach(((t) => {
				var e;
				null == (e = t.steps) || e.forEach(((t) => {
					null != t && t.selector && s.add(null == t ? void 0 : t.selector);
				}));
			})), null == (r = this._instance) || r.autocapture.setElementSelectors(s);
		}
	}
	on(t, e) {
		var i;
		null != e && 0 != t.length && (this.In.has(t) || this.In.has(null == e ? void 0 : e.event)) && this.Tn && (null == (i = this.Tn) ? void 0 : i.size) > 0 && this.Tn.forEach(((t) => {
			this.Mn(e, t) && this._n.emit("actionCaptured", t.name);
		}));
	}
	En(t) {
		this.onAction("actionCaptured", ((e) => t(e)));
	}
	Mn(t, e) {
		if (null == (null == e ? void 0 : e.steps)) return !1;
		for (var i of e.steps) if (this.wn(t, i)) return !0;
		return !1;
	}
	onAction(t, e) {
		return this._n.on(t, e);
	}
	kn(t, e) {
		if (null != e && e.url) {
			var i;
			var r = null == t || null == (i = t.properties) ? void 0 : i.$current_url;
			if (!r || "string" != typeof r) return !1;
			if (!sl(r, e.url, e.url_matching || "contains")) return !1;
		}
		return !0;
	}
	Sn(t, e) {
		return !!this.Rn(t, e) && !!this.Pn(t, e) && !!this.On(t, e);
	}
	Rn(t, e) {
		var i;
		if (null == e || !e.href) return !0;
		var r = this.Fn(t);
		if (r.length > 0) return r.some(((t) => sl(t.href, e.href, e.href_matching || "exact")));
		var s;
		var n = (null == t || null == (i = t.properties) ? void 0 : i.$elements_chain) || "";
		return !!n && sl((s = n.match(/(?::|")href="(.*?)"/)) ? s[1] : "", e.href, e.href_matching || "exact");
	}
	Pn(t, e) {
		var i;
		if (null == e || !e.text) return !0;
		var r = this.Fn(t);
		if (r.length > 0) return r.some(((t) => sl(t.text, e.text, e.text_matching || "exact") || sl(t.$el_text, e.text, e.text_matching || "exact")));
		var s;
		var n;
		var o;
		var a = (null == t || null == (i = t.properties) ? void 0 : i.$elements_chain) || "";
		return !!a && (s = function(t) {
			for (var e, i = [], r = /(?::|")text="(.*?)"/g; !Q(e = r.exec(t));) i.includes(e[1]) || i.push(e[1]);
			return i;
		}(a), n = e.text, o = e.text_matching || "exact", s.some(((t) => sl(t, n, o))));
	}
	On(t, e) {
		var i;
		var r;
		if (null == e || !e.selector) return !0;
		var s = null == t || null == (i = t.properties) ? void 0 : i.$element_selectors;
		if (null != s && s.includes(e.selector)) return !0;
		var n = (null == t || null == (r = t.properties) ? void 0 : r.$elements_chain) || "";
		if (e.selector_regex && n) try {
			return new RegExp(e.selector_regex).test(n);
		} catch (t) {
			return !1;
		}
		return !1;
	}
	Fn(t) {
		var e;
		return null == (null == t || null == (e = t.properties) ? void 0 : e.$elements) ? [] : null == t ? void 0 : t.properties.$elements;
	}
	Cn(t, e) {
		return null == e || !e.properties || 0 === e.properties.length || oa(e.properties.reduce(((t, e) => {
			var i = H(e.value) ? e.value.map(String) : null != e.value ? [String(e.value)] : [];
			return t[e.key] = {
				values: i,
				operator: e.operator || "exact"
			}, t;
		}), {}), null == t ? void 0 : t.properties);
	}
};
var ol = class {
	constructor(t) {
		this.Ln = [], this._instance = t, this.An = /* @__PURE__ */ new Map(), this.$n = /* @__PURE__ */ new Map(), this.Nn = /* @__PURE__ */ new Map();
	}
	Dn(t, e) {
		return !!t && oa(t.propertyFilters, null == e ? void 0 : e.properties);
	}
	qn(t, e) {
		var i = /* @__PURE__ */ new Map();
		return t.forEach(((t) => {
			var r;
			null == (r = t.conditions) || null == (r = r[e]) || null == (r = r.values) || r.forEach(((e) => {
				if (null != e && e.name) {
					var r = i.get(e.name) || [];
					r.push(t.id), i.set(e.name, r);
				}
			}));
		})), i;
	}
	jn(t, e, i) {
		var r = (i === Pn.Activation ? this.An : this.$n).get(t);
		var s = [];
		return this.Hn(((t) => {
			s = t.filter(((t) => null == r ? void 0 : r.includes(t.id)));
		})), s.filter(((r) => {
			var s;
			var n = null == (s = r.conditions) || null == (s = s[i]) || null == (s = s.values) ? void 0 : s.find(((e) => e.name === t));
			return this.Dn(n, e);
		}));
	}
	register(t) {
		var e;
		W(null == (e = this._instance) ? void 0 : e._addCaptureHook) || (this.Bn(t), this.Un(t));
	}
	Un(t) {
		var e = t.filter(((t) => {
			var e;
			var i;
			return (null == (e = t.conditions) ? void 0 : e.actions) && (null == (i = t.conditions) || null == (i = i.actions) || null == (i = i.values) ? void 0 : i.length) > 0;
		}));
		0 !== e.length && (this.zn ?? (this.zn = new nl(this._instance), this.zn.init(), this.zn.En(((t) => {
			this.onAction(t);
		}))), e.forEach(((t) => {
			var e;
			var i;
			var r;
			var s;
			var n;
			t.conditions && null != (e = t.conditions) && e.actions && null != (i = t.conditions) && null != (i = i.actions) && i.values && (null == (r = t.conditions) || null == (r = r.actions) || null == (r = r.values) ? void 0 : r.length) > 0 && (null == (s = this.zn) || s.register(t.conditions.actions.values), null == (n = t.conditions) || null == (n = n.actions) || null == (n = n.values) || n.forEach(((e) => {
				if (e && e.name) {
					var i = this.Nn.get(e.name);
					i && i.push(t.id), this.Nn.set(e.name, i || [t.id]);
				}
			})));
		})));
	}
	Bn(t) {
		var e;
		var i = t.filter(((t) => {
			var e;
			var i;
			return (null == (e = t.conditions) ? void 0 : e.events) && (null == (i = t.conditions) || null == (i = i.events) || null == (i = i.values) ? void 0 : i.length) > 0;
		}));
		var r = t.filter(((t) => {
			var e;
			var i;
			return (null == (e = t.conditions) ? void 0 : e.cancelEvents) && (null == (i = t.conditions) || null == (i = i.cancelEvents) || null == (i = i.values) ? void 0 : i.length) > 0;
		}));
		0 === i.length && 0 === r.length || (null == (e = this._instance) || e._addCaptureHook(((t, e) => {
			this.onEvent(t, e);
		})), this.An = this.qn(t, Pn.Activation), this.$n = this.qn(t, Pn.Cancellation));
	}
	onEvent(t, e) {
		var i;
		var r;
		var s = this.Vn();
		var n = (null == e || null == (i = e.properties) ? void 0 : i.$survey_id) || (null == e || null == (r = e.properties) ? void 0 : r.$product_tour_id);
		if (n && this.getActivatedIds().includes(n)) {
			var o = this.Wn(t, n);
			if ("consume" === o) return s.info("event consumed activated item, removing it", {
				event: t,
				itemId: n
			}), void this.Zn([n]);
			if ("persist" === o) return s.info("shown item promoted to persisted activation", {
				event: t,
				itemId: n
			}), void this.Gn(n);
		}
		if (this.$n.has(t)) {
			var a = this.jn(t, e, Pn.Cancellation);
			a.length > 0 && (s.info("cancel event matched, cancelling items", {
				event: t,
				itemsToCancel: a.map(((t) => t.id))
			}), this.Zn(a.map(((t) => t.id))), a.forEach(((t) => this.Qn(t.id))));
		}
		if (this.An.has(t)) {
			s.info("event name matched", {
				event: t,
				eventPayload: e,
				items: this.An.get(t)
			});
			var l = this.jn(t, e, Pn.Activation);
			this.Jn(l.map(((t) => t.id)));
		}
	}
	onAction(t) {
		this.Nn.has(t) && this.Jn(this.Nn.get(t) || []);
	}
	Jn(t) {
		0 !== t.length && (this.Ln = [.../* @__PURE__ */ new Set([...this.Ln, ...t])], this.Vn().info("updating activated items", { activatedItems: this.getActivatedIds() }));
	}
	Gn(t) {
		this.Ln = this.Ln.filter(((e) => e !== t));
		var e = this.Kn();
		e.includes(t) || this.Yn([...e, t]);
	}
	Zn(t) {
		var e = new Set(t);
		this.Ln = this.Ln.filter(((t) => !e.has(t)));
		var i = this.Kn();
		var r = i.filter(((t) => !e.has(t)));
		r.length !== i.length && this.Yn(r);
	}
	Kn() {
		var t;
		var e = this.Xn();
		return (null == (t = this._instance) || null == (t = t.persistence) ? void 0 : t.props[e]) || [];
	}
	getActivatedIds() {
		return [.../* @__PURE__ */ new Set([...this.Kn(), ...this.Ln])].filter(((t) => !this.ts(t)));
	}
	reset() {
		this.Ln = [], this.Kn().length > 0 && this.Yn([]);
	}
	getEventToItemsMap() {
		return this.An;
	}
	es() {
		return this.zn;
	}
};
var al = class extends ol {
	constructor(t) {
		super(t);
	}
	Xn() {
		return Xi;
	}
	rs() {
		return Nn.SHOWN;
	}
	Hn(t) {
		var e;
		null == (e = this._instance) || e.getSurveys(t);
	}
	Qn(t) {
		var e;
		null == (e = this._instance) || e.cancelPendingSurvey(t);
	}
	Vn() {
		return va;
	}
	Yn(t) {
		var e;
		null == (e = this._instance) || null == (e = e.persistence) || e.register({ [Xi]: t });
	}
	ts() {
		return !1;
	}
	Wn(t, e) {
		var i;
		this.Hn(((t) => {
			i = t.find(((t) => t.id === e));
		}));
		return !i || function(t) {
			var e;
			return da(t) && !(null == (e = t.conditions) || null == (e = e.events) || !e.repeatedActivation) || "always" === t.schedule;
		}(i) ? t === Nn.SHOWN ? "consume" : "ignore" : t === Nn.SHOWN ? "persist" : t === Nn.DISMISSED || t === Nn.SENT ? "consume" : "ignore";
	}
	getSurveys() {
		return this.getActivatedIds();
	}
	getEventToSurveys() {
		return this.getEventToItemsMap();
	}
};
var ll = "SDK is not enabled or survey functionality is not yet loaded";
var ul = "Disabled. Not loading surveys.";
var hl = null != t && t.location ? an(t.location.hash, "__posthog") || an(location.hash, "state") : null;
var dl = "_postHogToolbarParams";
var vl = pi("[Toolbar]");
var cl = pi("[FeatureFlags]");
var fl = pi("[FeatureFlags]", { debugEnabled: !0 });
var pl = "\" failed. Feature flags didn't load in time.";
var _l = (t) => {
	for (var e = {}, i = 0; t.length > i; i++) e[t[i]] = !0;
	return e;
};
var gl = (t) => {
	var e = {};
	for (var i of Ir(t || {})) {
		var r = i[1];
		r && (e[i[0]] = r);
	}
	return e;
};
var ml = pi("[Error tracking]");
var bl = "Refusing to render web experiment since the viewer is a likely bot";
var yl = {
	icontains: (t, e) => e.toLowerCase().indexOf(t.toLowerCase()) > -1,
	not_icontains: (t, e) => -1 === e.toLowerCase().indexOf(t.toLowerCase()),
	regex: (t, e) => ia(e, t),
	not_regex: (t, e) => !ia(e, t),
	exact: (t, e) => e === t,
	is_not: (t, e) => e !== t
};
var wl = class wl {
	get Se() {
		return this._instance.config;
	}
	constructor(t) {
		var e = this;
		this.getWebExperimentsAndEvaluateDisplayLogic = function(t) {
			void 0 === t && (t = !1), e.getWebExperiments(((t) => {
				wl.ns("retrieved web experiments from the server"), e.ss = /* @__PURE__ */ new Map(), t.forEach(((t) => {
					if (t.feature_flag_key) {
						var i;
						e.ss && (wl.ns("setting flag key ", t.feature_flag_key, " to web experiment ", t), null == (i = e.ss) || i.set(t.feature_flag_key, t));
						var r = e._instance.getFeatureFlag(t.feature_flag_key);
						J(r) && t.variants[r] && e.os(t.name, r, t.variants[r].transforms);
					} else if (t.variants) for (var s in t.variants) {
						var n = t.variants[s];
						wl.ls(n, e._instance) && e.os(t.name, s, n.transforms);
					}
				}));
			}), t);
		}, this._instance = t, this._instance.onFeatureFlags(((t) => {
			this.onFeatureFlags(t);
		}));
	}
	initialize() {}
	onFeatureFlags(t) {
		if (this._is_bot()) wl.ns(bl);
		else if (!this.Se.disable_web_experiments) {
			if (Q(this.ss)) return this.ss = /* @__PURE__ */ new Map(), this.loadIfEnabled(), void this.previewWebExperiment();
			wl.ns("applying feature flags", t), t.forEach(((t) => {
				var e;
				if (this.ss && null != (e = this.ss) && e.has(t)) {
					var i;
					var r = this._instance.getFeatureFlag(t);
					var s = null == (i = this.ss) ? void 0 : i.get(t);
					r && null != s && s.variants[r] && this.os(s.name, r, s.variants[r].transforms);
				}
			}));
		}
	}
	previewWebExperiment() {
		var t = wl.getWindowLocation();
		if (null != t && t.search) {
			var e = nn(null == t ? void 0 : t.search, "__experiment_id");
			var i = nn(null == t ? void 0 : t.search, "__experiment_variant");
			e && i && (wl.ns("previewing web experiments " + e + " && " + i), this.getWebExperiments(((t) => {
				this.us(parseInt(e), i, t);
			}), !1, !0));
		}
	}
	loadIfEnabled() {
		this.Se.disable_web_experiments || this.getWebExperimentsAndEvaluateDisplayLogic();
	}
	getWebExperiments(t, e, i) {
		if (this.Se.disable_web_experiments && !i) return t([]);
		var r = this._instance.get_property("$web_experiments");
		if (r && !e) return t(r);
		this._instance._send_request({
			url: this._instance.requestRouter.endpointFor("api", "/api/web_experiments/?token=" + this.Se.token),
			method: "GET",
			callback: (e) => t(200 === e.statusCode && e.json && e.json.experiments || [])
		});
	}
	us(t, e, i) {
		var r = i.filter(((e) => e.id === t));
		r && r.length > 0 && (wl.ns("Previewing web experiment [" + r[0].name + "] with variant [" + e + "]"), this.os(r[0].name, e, r[0].variants[e].transforms));
	}
	static ls(t, e) {
		return !Q(t.conditions) && wl.hs(t, e) && wl.ds(t);
	}
	static hs(t, e) {
		var i;
		if (Q(t.conditions) || Q(null == (i = t.conditions) ? void 0 : i.url)) return !0;
		var r = wl.getWindowLocation();
		if (r) {
			var s;
			var n;
			var o;
			var a = rs(e, r.href);
			return null == (s = t.conditions) || !s.url || yl[null !== (n = null == (o = t.conditions) ? void 0 : o.urlMatchType) && void 0 !== n ? n : "icontains"](t.conditions.url, a);
		}
		return !1;
	}
	static getWindowLocation() {
		return null == t ? void 0 : t.location;
	}
	static ds(t) {
		var e;
		if (Q(t.conditions) || Q(null == (e = t.conditions) ? void 0 : e.utm)) return !0;
		var i = pn();
		if (i.utm_source) {
			var r;
			var s;
			var n;
			var o;
			var a;
			var l;
			var u;
			var h;
			var d = null == (r = t.conditions) || null == (r = r.utm) || !r.utm_campaign || (null == (s = t.conditions) || null == (s = s.utm) ? void 0 : s.utm_campaign) == i.utm_campaign;
			var v = null == (n = t.conditions) || null == (n = n.utm) || !n.utm_source || (null == (o = t.conditions) || null == (o = o.utm) ? void 0 : o.utm_source) == i.utm_source;
			var c = null == (a = t.conditions) || null == (a = a.utm) || !a.utm_medium || (null == (l = t.conditions) || null == (l = l.utm) ? void 0 : l.utm_medium) == i.utm_medium;
			var f = null == (u = t.conditions) || null == (u = u.utm) || !u.utm_term || (null == (h = t.conditions) || null == (h = h.utm) ? void 0 : h.utm_term) == i.utm_term;
			return d && c && f && v;
		}
		return !1;
	}
	static ns(t) {
		for (var e = arguments.length, i = new Array(e > 1 ? e - 1 : 0), r = 1; e > r; r++) i[r - 1] = arguments[r];
		fi.info("[WebExperiments] " + t, i);
	}
	os(t, e, i) {
		this._is_bot() ? wl.ns(bl) : "control" !== e ? i.forEach(((i) => {
			if (i.selector) {
				var r;
				wl.ns("applying transform of variant " + e + " for experiment " + t + " ", i);
				(null == (r = document) ? void 0 : r.querySelectorAll(i.selector))?.forEach(((t) => {
					var e = t;
					i.html && (e.innerHTML = i.html), i.css && e.setAttribute("style", i.css);
				}));
			}
		})) : wl.ns("Control variants leave the page unmodified.");
	}
	_is_bot() {
		return i && this._instance ? ta(i, this.Se.custom_blocked_useragents) : void 0;
	}
};
var El = pi("[Conversations]");
var xl = "Conversations not available yet.";
var Sl = "console";
var kl = { featureFlags: class {
	constructor(e) {
		this.cs = !1, this.vs = !1, this.fs = !1, this.ps = !1, this.gs = !1, this.ys = !1, this.bs = !1, this._s = !1, this.ws = 0, this.xs = () => {
			var t = this.ks();
			this.ws = 0, t && this.reloadFeatureFlags();
		}, this._instance = e, this.featureFlagEventHandlers = [], t && Nr(t, "online", this.xs);
	}
	destroy() {
		t?.removeEventListener("online", this.xs);
	}
	get Se() {
		return this._instance.config;
	}
	get ni() {
		return this._instance.persistence;
	}
	Ss(t) {
		return this._instance.get_property(t);
	}
	Cs() {
		var t;
		var e;
		return null !== (t = null == (e = this.ni) ? void 0 : e.lr(this.Se.feature_flag_cache_ttl_ms)) && void 0 !== t && t;
	}
	Is() {
		return !!this.Cs() && (this._s || this.fs || (this._s = !0, cl.warn("Feature flag cache is stale, triggering refresh..."), this.reloadFeatureFlags()), !0);
	}
	Ts() {
		var t;
		var e = null !== (t = this.Se.evaluation_contexts) && void 0 !== t ? t : this.Se.evaluation_environments;
		return !this.Se.evaluation_environments || this.Se.evaluation_contexts || this.bs || (cl.warn("evaluation_environments is deprecated. Use evaluation_contexts instead. evaluation_environments will be removed in a future version."), this.bs = !0), null != e && e.length ? e.filter(((t) => {
			var e = t && "string" == typeof t && t.trim().length > 0;
			return e || cl.error("Invalid evaluation context found:", t, "Expected non-empty string"), e;
		})) : [];
	}
	Ms() {
		return this.Ts().length > 0;
	}
	Es() {
		var t = this.Se.flag_keys;
		if (!W(t)) {
			if (H(t)) return t.filter(((t) => {
				var e = t && "string" == typeof t && t.trim().length > 0;
				return e || cl.error("Invalid flag key found:", t, "Expected non-empty string"), e;
			}));
			cl.error("Invalid flag_keys found:", t, "Expected array of non-empty strings");
		}
	}
	initialize() {
		var t;
		var e;
		var i = this._instance.config;
		var r = null !== (t = null == (e = i.bootstrap) ? void 0 : e.featureFlags) && void 0 !== t ? t : {};
		if (Object.keys(r).length) {
			var s;
			var n;
			var o = null !== (s = null == (n = i.bootstrap) ? void 0 : n.featureFlagPayloads) && void 0 !== s ? s : {};
			var a = Object.keys(r).filter(((t) => !!r[t])).reduce(((t, e) => (t[e] = r[e] || !1, t)), {});
			var l = Object.keys(o).filter(((t) => a[t])).reduce(((t, e) => (o[e] && (t[e] = o[e]), t)), {});
			this.receivedFeatureFlags({
				featureFlags: a,
				featureFlagPayloads: l
			});
		}
	}
	updateFlags(t, e, i) {
		var r;
		var s;
		var n = null != i && i.merge && null !== (r = this.Ss(ji)) && void 0 !== r ? r : {};
		var o = null != i && i.merge && null !== (s = this.Ss(qi)) && void 0 !== s ? s : {};
		var a = _({}, n, t);
		var l = _({}, o, e);
		var u = {};
		for (var h of Object.entries(a)) {
			var d = h[0];
			var v = h[1];
			u[d] = {
				key: d,
				enabled: b(v),
				variant: y(v),
				reason: void 0,
				metadata: W(null == l ? void 0 : l[d]) ? void 0 : {
					id: 0,
					version: void 0,
					description: void 0,
					payload: l[d]
				}
			};
		}
		this.receivedFeatureFlags({ flags: u });
	}
	get hasLoadedFlags() {
		return this.vs;
	}
	getFlags() {
		return Object.keys(this.getFlagVariants());
	}
	getFlagsWithDetails() {
		var t = this.Ss(Hi);
		var e = this.Ss(Gi);
		var i = this.Ss(Wi);
		if (!i && !e) return t || {};
		var r = Or({}, t || {});
		for (var n of [.../* @__PURE__ */ new Set([...Object.keys(i || {}), ...Object.keys(e || {})])]) {
			var o;
			var a;
			var l = r[n];
			var u = null == e ? void 0 : e[n];
			var h = W(u) ? null !== (o = null == l ? void 0 : l.enabled) && void 0 !== o && o : !!u;
			var d = W(u) ? l.variant : "string" == typeof u ? u : void 0;
			var v = null == i ? void 0 : i[n];
			var c = _({}, l, {
				enabled: h,
				variant: h ? null != d ? d : null == l ? void 0 : l.variant : void 0
			});
			h !== (null == l ? void 0 : l.enabled) && (c.original_enabled = null == l ? void 0 : l.enabled), d !== (null == l ? void 0 : l.variant) && (c.original_variant = null == l ? void 0 : l.variant), v && (c.metadata = _({}, null == l ? void 0 : l.metadata, {
				payload: v,
				original_payload: null == l || null == (a = l.metadata) ? void 0 : a.payload
			})), r[n] = c;
		}
		return this.cs || (cl.warn(" Overriding feature flag details!", {
			flagDetails: t,
			overriddenPayloads: i,
			finalDetails: r
		}), this.cs = !0), r;
	}
	getAllFeatureFlags() {
		var t = this.getFlagVariants();
		var e = this.getFlagPayloads();
		return Object.keys(t).map(((i) => {
			var r = t[i];
			return {
				key: i,
				enabled: b(r),
				variant: y(r),
				payload: m(e[i])
			};
		}));
	}
	getFlagVariants() {
		var t = this.Ss(ji);
		var e = this.Ss(Gi);
		if (!e) return t || {};
		for (var i = Or({}, t), r = Object.keys(e), s = 0; r.length > s; s++) i[r[s]] = e[r[s]];
		return this.cs || (cl.warn(" Overriding feature flags!", {
			enabledFlags: t,
			overriddenFlags: e,
			finalFlags: i
		}), this.cs = !0), i;
	}
	getFlagPayloads() {
		var t = this.Ss(qi);
		var e = this.Ss(Wi);
		if (!e) return t || {};
		for (var i = Or({}, t || {}), r = Object.keys(e), s = 0; r.length > s; s++) i[r[s]] = e[r[s]];
		return this.cs || (cl.warn(" Overriding feature flag payloads!", {
			flagPayloads: t,
			overriddenPayloads: e,
			finalPayloads: i
		}), this.cs = !0), i;
	}
	reloadFeatureFlags() {
		this.ps || this.Se.advanced_disable_feature_flags || this.ks() || this.Rs || (this._instance.Hi.emit("featureFlagsReloading", !0), this.Rs = setTimeout((() => {
			this.Ps();
		}), 5));
	}
	Os() {
		clearTimeout(this.Rs), this.Rs = void 0;
	}
	ensureFlagsLoaded() {
		this.vs || this.fs || this.Rs || this.reloadFeatureFlags();
	}
	setAnonymousDistinctId(t) {
		this.$anon_distinct_id = t;
	}
	setReloadingPaused(t) {
		this.ps = t;
	}
	Ps(t) {
		var e;
		if (this.Os(), !this._instance.Or() && !this.ks()) if (this.fs) this.gs = !0;
		else {
			var i = this.Se.token;
			var r = this.Ss(bi);
			var s = {
				token: i,
				distinct_id: this._instance.get_distinct_id(),
				groups: this._instance.getGroups(),
				$anon_distinct_id: this.$anon_distinct_id,
				person_properties: _({}, (null == (e = this.ni) ? void 0 : e.get_initial_props()) || {}, this.Ss(Ji) || {}),
				group_properties: this.Ss(Ki),
				timezone: xn()
			};
			Y(r) || W(r) || (s.$device_id = r), (null != t && t.disableFlags || this.Se.advanced_disable_feature_flags) && (s.disable_flags = !0), this.Ms() && (s.evaluation_contexts = this.Ts());
			var n = this.Es();
			W(n) || (s.flag_keys = n);
			var o = !!this.Se.advanced_only_evaluate_survey_feature_flags;
			var a = this._instance.requestRouter.endpointFor("flags", "/flags/?v=2" + (this.Se.advanced_only_evaluate_survey_feature_flags ? "&only_evaluate_survey_feature_flags=true" : ""));
			this.fs = !0, this._instance._send_request({
				method: "POST",
				url: a,
				data: s,
				compression: this.Se.disable_compression ? void 0 : Jn.Base64,
				timeout: this.Se.feature_flag_request_timeout_ms,
				callback: (t) => {
					var e;
					var i;
					var r;
					var n = !0;
					if (this.Fs(t.statusCode), 200 === t.statusCode && (this.gs || (this.$anon_distinct_id = void 0), n = !1), this.fs = !1, !s.disable_flags || this.gs) {
						this.ys = !n;
						var a = [];
						t.error ? t.error instanceof Error ? a.push("AbortError" === t.error.name ? "timeout" : "connection_error") : a.push("unknown_error") : 200 !== t.statusCode && a.push("api_error_" + t.statusCode), null != (e = t.json) && e.errorsWhileComputingFlags && a.push("errors_while_computing_flags");
						var l;
						var u = !(null == (i = t.json) || null == (i = i.quotaLimited) || !i.includes("feature_flags"));
						if (u && a.push("quota_limited"), null == (r = this.ni) || r.register({ [ir]: a }), u) cl.warn("You have hit your feature flags quota limit, and will not be able to load feature flags until the quota is reset.  Please visit https://posthog.com/docs/billing/limits-alerts to learn more.");
						else s.disable_flags || this.receivedFeatureFlags(null !== (l = t.json) && void 0 !== l ? l : {}, n, { partialResponse: o }), this.gs && (this.gs = !1, this.Ps());
					}
				}
			});
		}
	}
	ks() {
		return ln(this.ws, 3);
	}
	Fs(t) {
		this.ws = un(t, this.ws, 3, (() => cl.warn("Feature flag requests are failing before receiving an HTTP response; this can happen due to network issues, CORS, browser blocking, or ad blockers. Stopped refreshing feature flags; will try again when connectivity changes.")));
	}
	getFeatureFlag(t, e) {
		var i;
		if (void 0 === e && (e = {}), !e.fresh || this.ys) if (this.vs || this.getFlags() && this.getFlags().length > 0) {
			if (!this.Is()) {
				var r = this.getFeatureFlagResult(t, e);
				return null !== (i = null == r ? void 0 : r.variant) && void 0 !== i ? i : null == r ? void 0 : r.enabled;
			}
		} else cl.warn("getFeatureFlag for key \"" + t + pl);
	}
	getFeatureFlagDetails(t) {
		return this.getFlagsWithDetails()[t];
	}
	getFeatureFlagPayload(t) {
		var e = this.getFeatureFlagResult(t, { send_event: !1 });
		return null == e ? void 0 : e.payload;
	}
	getFeatureFlagResult(t, e) {
		if (void 0 === e && (e = {}), !e.fresh || this.ys) if (this.vs || this.getFlags() && this.getFlags().length > 0) {
			if (!this.Is()) {
				var i = this.getFlagVariants();
				var r = t in i;
				var s = i[t];
				var n = this.getFlagPayloads()[t];
				var o = String(s);
				var a = this.Ss(Vi) || void 0;
				var l = this.Ss(rr) || void 0;
				var u = this.Ss(tr) || {};
				if (this.Se.advanced_feature_flags_dedup_per_session) {
					var h;
					var d = this._instance.get_session_id();
					var v = this.Ss(er);
					d && d !== v && (u = {}, null == (h = this.ni) || h.register({
						[tr]: u,
						[er]: d
					}));
				}
				if ((e.send_event || !("send_event" in e)) && (!(t in u) || !u[t].includes(o))) {
					var c;
					var f;
					var p;
					var _;
					var g;
					var b;
					var y;
					var w;
					var E;
					var x;
					H(u[t]) ? u[t].push(o) : u[t] = [o], null == (c = this.ni) || c.register({ [tr]: u });
					var S = this.getFeatureFlagDetails(t);
					var k = [...null !== (f = this.Ss(ir)) && void 0 !== f ? f : []];
					W(s) && k.push("flag_missing");
					var T = {
						$feature_flag: t,
						$feature_flag_response: s,
						$feature_flag_payload: n || null,
						$feature_flag_request_id: a,
						$feature_flag_evaluated_at: l,
						$feature_flag_bootstrapped_response: (null == (p = this.Se.bootstrap) || null == (p = p.featureFlags) ? void 0 : p[t]) || null,
						$feature_flag_bootstrapped_payload: (null == (_ = this.Se.bootstrap) || null == (_ = _.featureFlagPayloads) ? void 0 : _[t]) || null,
						$used_bootstrap_value: !this.ys
					};
					W(null == S || null == (g = S.metadata) ? void 0 : g.version) || (T.$feature_flag_version = S.metadata.version);
					var R;
					var P = null !== (b = null == S || null == (y = S.reason) ? void 0 : y.description) && void 0 !== b ? b : null == S || null == (w = S.reason) ? void 0 : w.code;
					P && (T.$feature_flag_reason = P), null != S && null != (E = S.metadata) && E.id && (T.$feature_flag_id = S.metadata.id), W(null == S ? void 0 : S.original_variant) && W(null == S ? void 0 : S.original_enabled) || (T.$feature_flag_original_response = W(S.original_variant) ? S.original_enabled : S.original_variant), null != S && null != (x = S.metadata) && x.original_payload && (T.$feature_flag_original_payload = null == S || null == (R = S.metadata) ? void 0 : R.original_payload), k.length && (T.$feature_flag_error = k.join(",")), this._instance.capture("$feature_flag_called", T);
				}
				if (r) return {
					key: t,
					enabled: !!s,
					variant: "string" == typeof s ? s : void 0,
					payload: m(n)
				};
			}
		} else cl.warn("getFeatureFlagResult for key \"" + t + pl);
	}
	getRemoteConfigPayload(t, e) {
		var i = this.Se.token;
		var r = {
			distinct_id: this._instance.get_distinct_id(),
			token: i
		};
		this.Ms() && (r.evaluation_contexts = this.Ts());
		var s = this.Es();
		W(s) || (r.flag_keys = s), this._instance._send_request({
			method: "POST",
			url: this._instance.requestRouter.endpointFor("flags", "/flags/?v=2"),
			data: r,
			compression: this.Se.disable_compression ? void 0 : Jn.Base64,
			timeout: this.Se.feature_flag_request_timeout_ms,
			callback(i) {
				var r;
				var s = null == (r = i.json) ? void 0 : r.featureFlagPayloads;
				e((null == s ? void 0 : s[t]) || void 0);
			}
		});
	}
	isFeatureEnabled(t, e) {
		if (void 0 === e && (e = {}), !e.fresh || this.ys) {
			if (this.vs || this.getFlags() && this.getFlags().length > 0) {
				var i = this.getFeatureFlag(t, e);
				return W(i) ? void 0 : !!i;
			}
			cl.warn("isFeatureEnabled for key \"" + t + pl);
		}
	}
	addFeatureFlagsHandler(t) {
		this.featureFlagEventHandlers.push(t);
	}
	removeFeatureFlagsHandler(t) {
		this.featureFlagEventHandlers = this.featureFlagEventHandlers.filter(((e) => e !== t));
	}
	receivedFeatureFlags(t, e, i) {
		if (this.ni) {
			this.vs = !0;
			var r = this.getFlagVariants();
			var s = this.getFlagPayloads();
			var n = this.getFlagsWithDetails();
			(function(t, e, i, r, s, n) {
				void 0 === i && (i = {}), void 0 === r && (r = {}), void 0 === s && (s = {});
				var o = ((t) => {
					var e = t.flags;
					return e ? (t.featureFlags = Object.fromEntries(Object.keys(e).map(((t) => {
						var i;
						return [t, null !== (i = e[t].variant) && void 0 !== i ? i : e[t].enabled];
					}))), t.featureFlagPayloads = Object.fromEntries(Object.keys(e).filter(((t) => e[t].enabled)).filter(((t) => {
						var i;
						return null == (i = e[t].metadata) ? void 0 : i.payload;
					})).map(((t) => {
						var i;
						return [t, null == (i = e[t].metadata) ? void 0 : i.payload];
					})))) : t.featureFlags && cl.warn("Using an older version of the feature flags endpoint. Please upgrade your PostHog server to the latest version"), t;
				})(t);
				var a = o.flags;
				var l = o.featureFlags;
				var u = o.featureFlagPayloads;
				if (l) {
					var h = t.requestId;
					var d = t.evaluatedAt;
					if (H(l)) {
						cl.warn("v1 of the feature flags endpoint is deprecated. Please use the latest version.");
						var v = {};
						if (l) for (var c = 0; l.length > c; c++) v[l[c]] = !0;
						e && e.register({
							[Bi]: l,
							[ji]: v
						});
					} else {
						var f = l;
						var p = u;
						var g = a;
						if (null != n && n.partialResponse) f = _({}, i, f), p = _({}, r, p), g = _({}, s, g);
						else if (t.errorsWhileComputingFlags) if (a) {
							var m = new Set(Object.keys(a).filter(((t) => {
								var e;
								return !(null != (e = a[t]) && e.failed);
							})));
							f = _({}, i, Object.fromEntries(Object.entries(f).filter(((t) => m.has(t[0]))))), p = _({}, r, Object.fromEntries(Object.entries(p || {}).filter(((t) => m.has(t[0]))))), g = _({}, s, Object.fromEntries(Object.entries(g || {}).filter(((t) => m.has(t[0])))));
						} else f = _({}, i, f), p = _({}, r, p), g = _({}, s, g);
						e && e.register(_({
							[Bi]: Object.keys(gl(f)),
							[ji]: f || {},
							[qi]: p || {},
							[Hi]: g || {}
						}, h ? { [Vi]: h } : {}, d ? { [rr]: d } : {}));
					}
				}
			})(t, this.ni, r, s, n, i), e || (this._s = !1), this.Ls(e);
		}
	}
	override(t, e) {
		void 0 === e && (e = !1), cl.warn("override is deprecated. Please use overrideFeatureFlags instead."), this.overrideFeatureFlags({
			flags: t,
			suppressWarning: e
		});
	}
	overrideFeatureFlags(t) {
		if (!this._instance.__loaded || !this.ni) return cl.uninitializedWarning("posthog.featureFlags.overrideFeatureFlags");
		if (!1 === t) return this.ni.unregister(Gi), this.ni.unregister(Wi), this.Ls(), fl.info("All overrides cleared");
		if (H(t)) {
			var e = _l(t);
			return this.ni.register({ [Gi]: e }), this.Ls(), fl.info("Flag overrides set", { flags: t });
		}
		if (t && "object" == typeof t && ("flags" in t || "payloads" in t)) {
			var i;
			var r = t;
			if (this.cs = Boolean(null !== (i = r.suppressWarning) && void 0 !== i && i), "flags" in r) {
				if (!1 === r.flags) this.ni.unregister(Gi), fl.info("Flag overrides cleared");
				else if (r.flags) {
					if (H(r.flags)) {
						var s = _l(r.flags);
						this.ni.register({ [Gi]: s });
					} else this.ni.register({ [Gi]: r.flags });
					fl.info("Flag overrides set", { flags: r.flags });
				}
			}
			"payloads" in r && (!1 === r.payloads ? (this.ni.unregister(Wi), fl.info("Payload overrides cleared")) : r.payloads && (this.ni.register({ [Wi]: r.payloads }), fl.info("Payload overrides set", { payloads: r.payloads }))), this.Ls();
			return;
		}
		if (t && "object" == typeof t) return this.ni.register({ [Gi]: t }), this.Ls(), fl.info("Flag overrides set", { flags: t });
		cl.warn("Invalid overrideOptions provided to overrideFeatureFlags", { overrideOptions: t });
	}
	onFeatureFlags(t) {
		if (this.addFeatureFlagsHandler(t), this.vs) {
			var e = this.As();
			var i = e.flags;
			var r = e.flagVariants;
			try {
				t(i, r);
			} catch (t) {
				cl.error("Error while running feature flags callback", t);
			}
		}
		return () => this.removeFeatureFlagsHandler(t);
	}
	updateEarlyAccessFeatureEnrollment(t, e, i) {
		var r;
		var s = (this.Ss(zi) || []).find(((e) => e.flagKey === t));
		var n = { ["$feature_enrollment/" + t]: e };
		var o = {
			$feature_flag: t,
			$feature_enrollment: e,
			$set: n
		};
		s && (o.$early_access_feature_name = s.name), i && (o.$feature_enrollment_stage = i), this._instance.capture("$feature_enrollment_update", o), this.setPersonPropertiesForFlags(n, !1);
		var a = _({}, this.getFlagVariants(), { [t]: e });
		null == (r = this.ni) || r.register({
			[Bi]: Object.keys(gl(a)),
			[ji]: a
		}), this.Ls();
	}
	getEarlyAccessFeatures(t, e, i) {
		void 0 === e && (e = !1);
		var r = this.Ss(zi);
		var s = i ? "&" + i.map(((t) => "stage=" + t)).join("&") : "";
		if (r && !e) return t(r);
		this._instance._send_request({
			url: this._instance.requestRouter.endpointFor("api", "/api/early_access_features/?token=" + this.Se.token + s),
			method: "GET",
			callback: (e) => {
				var i;
				var r;
				if (e.json) {
					var s = e.json.earlyAccessFeatures;
					return null == (i = this.ni) || i.unregister(zi), null == (r = this.ni) || r.register({ [zi]: s }), t(s);
				}
			}
		});
	}
	As() {
		var t = this.getFlags();
		var e = this.getFlagVariants();
		return {
			flags: t.filter(((t) => e[t])),
			flagVariants: Object.keys(e).filter(((t) => e[t])).reduce(((t, i) => (t[i] = e[i], t)), {})
		};
	}
	Ls(t) {
		var e = this.As();
		var i = e.flags;
		var r = e.flagVariants;
		this.featureFlagEventHandlers.forEach(((e) => {
			try {
				e(i, r, { errorsLoading: t });
			} catch (t) {
				cl.error("Error while running feature flags callback", t);
			}
		}));
	}
	setPersonPropertiesForFlags(t, e) {
		void 0 === e && (e = !0);
		var i = this.Ss(Ji) || {};
		var r = (null == t ? void 0 : t.$set) || (null != t && t.$set_once ? {} : t);
		var s = null == t ? void 0 : t.$set_once;
		var n = {};
		if (s) for (var o in s) ({}).hasOwnProperty.call(s, o) && (o in i || (n[o] = s[o]));
		this._instance.register({ [Ji]: _({}, i, n, r) }), e && this._instance.reloadFeatureFlags();
	}
	unsetPersonPropertiesForFlags(t, e) {
		void 0 === e && (e = !0);
		var i = _({}, this.Ss(Ji) || {});
		t.forEach(((t) => {
			delete i[t];
		})), this._instance.register({ [Ji]: i }), e && this._instance.reloadFeatureFlags();
	}
	resetPersonPropertiesForFlags(t) {
		void 0 === t && (t = !0), this._instance.unregister(Ji), t && this._instance.reloadFeatureFlags();
	}
	setGroupPropertiesForFlags(t, e) {
		void 0 === e && (e = !0);
		var i = this.Ss(Ki) || {};
		0 !== Object.keys(i).length && Object.keys(i).forEach(((e) => {
			i[e] = _({}, i[e], t[e]), delete t[e];
		})), this._instance.register({ [Ki]: _({}, i, t) }), e && this._instance.reloadFeatureFlags();
	}
	resetGroupPropertiesForFlags(t) {
		if (t) {
			var e = this.Ss(Ki) || {};
			this._instance.register({ [Ki]: _({}, e, { [t]: {} }) });
		} else this._instance.unregister(Ki);
	}
	reset() {
		this.vs = !1, this.fs = !1, this.ps = !1, this.gs = !1, this.ys = !1, this.$anon_distinct_id = void 0, this.Os(), this.cs = !1, this.ws = 0;
	}
} };
var Tl = { sessionRecording: class {
	get Se() {
		return this._instance.config;
	}
	get ni() {
		return this._instance.persistence;
	}
	get started() {
		var t;
		return !(null == (t = this.$s) || !t.isStarted);
	}
	get status() {
		var t;
		var e;
		return this.Ns === Wa || this.Ns === Ja ? this.Ns : null !== (t = null == (e = this.$s) ? void 0 : e.status) && void 0 !== t ? t : this.Ns;
	}
	constructor(t) {
		if (this._forceAllowLocalhostNetworkCapture = !1, this.Ns = Va, this.Ds = void 0, this._instance = t, !this._instance.sessionManager) throw Ya.error("started without valid sessionManager"), /* @__PURE__ */ new Error(Ka + " started without valid sessionManager. This is a bug.");
		if (this.Se.cookieless_mode === mr) throw new Error(Ka + " cannot be used with cookieless_mode=\"always\"");
	}
	initialize() {
		this.startIfEnabledOrStop();
	}
	get qs() {
		var e;
		var i = !(null == (e = this._instance.get_property(Ci)) || !e.enabled);
		var r = !this.Se.disable_session_recording;
		var s = this.Se.disable_session_recording || this._instance.consent.isOptedOut();
		return t && i && r && !s;
	}
	startIfEnabledOrStop(t) {
		var e;
		if (!this.qs || null == (e = this.$s) || !e.isStarted) {
			var i = !W(Object.assign) && !W(Array.from);
			this.qs && i ? (this.js(t), Ya.info("starting")) : (this.Ns = Va, this.stopRecording());
		}
	}
	js(t) {
		var e;
		var i;
		var r;
		this.qs && (this.Ns !== Wa && this.Ns !== Ja && (this.Ns = Ga), null != h && null != (e = h.__PosthogExtensions__) && null != (e = e.rrweb) && e.record && null != (i = h.__PosthogExtensions__) && i.initSessionRecording ? this.Hs(t) : null == (r = h.__PosthogExtensions__) || null == r.loadExternalDependency || r.loadExternalDependency(this._instance, this.Bs, ((e) => {
			if (e) return Ya.error("could not load recorder", e);
			this.Hs(t);
		})));
	}
	stopRecording() {
		var t;
		var e;
		null == (t = this.Ds) || t.call(this), this.Ds = void 0, null == (e = this.$s) || e.stop();
	}
	Us() {
		var t;
		var e;
		null == (t = this.Ds) || t.call(this), this.Ds = void 0, null == (e = this.$s) || e.discard();
	}
	zs() {
		var t;
		var e;
		null == (t = this.ni) || t.unregister(Li), null == (e = this.ni) || e.unregister(Mi);
	}
	Vs(t, e) {
		if (Q(t)) return null;
		var i;
		var r = X(t) ? t : parseFloat(t);
		return "number" != typeof (i = r) || !Number.isFinite(i) || 0 > i || i > 1 ? (Ya.warn(e + " must be between 0 and 1. Ignoring invalid value:", t), null) : r;
	}
	Ws(t) {
		if (this.ni) {
			var e;
			var i;
			var r = this.ni;
			var s = () => {
				var e;
				var i = !1 === t.sessionRecording ? void 0 : t.sessionRecording;
				var s = this.Vs(null == (e = this.Se.session_recording) ? void 0 : e.sampleRate, "session_recording.sampleRate");
				var n = this.Vs(null == i ? void 0 : i.sampleRate, "remote config sampleRate");
				var o = null != s ? s : n;
				Q(o) && this.zs();
				var a = null == i ? void 0 : i.minimumDurationMilliseconds;
				r.register({ [Ci]: _({
					cache_timestamp: Date.now(),
					enabled: !!i
				}, i, {
					networkPayloadCapture: _({ capturePerformance: t.capturePerformance }, null == i ? void 0 : i.networkPayloadCapture),
					canvasRecording: {
						enabled: null == i ? void 0 : i.recordCanvas,
						fps: null == i ? void 0 : i.canvasFps,
						quality: null == i ? void 0 : i.canvasQuality
					},
					sampleRate: o,
					minimumDurationMilliseconds: W(a) ? null : a,
					endpoint: null == i ? void 0 : i.endpoint,
					triggerMatchType: null == i ? void 0 : i.triggerMatchType,
					masking: null == i ? void 0 : i.masking,
					urlTriggers: null == i ? void 0 : i.urlTriggers,
					version: null == i ? void 0 : i.version,
					triggerGroups: null == i ? void 0 : i.triggerGroups
				}) });
			};
			s(), null == (e = this.Ds) || e.call(this), this.Ds = null == (i = this._instance.sessionManager) ? void 0 : i.onSessionId(s);
		}
	}
	onRemoteConfig(t) {
		"sessionRecording" in t ? !1 === t.sessionRecording ? (this.Ws(t), this.Us()) : (this.Ws(t), this.startIfEnabledOrStop()) : (this.Ns === Wa && (this.Ns = Ja, Ya.warn("config refresh failed, recording will not start until page reload")), this.startIfEnabledOrStop());
	}
	log(t, e) {
		var i;
		void 0 === e && (e = "log"), null != (i = this.$s) && i.log ? this.$s.log(t, e) : Ya.warn("log called before recorder was ready");
	}
	get Bs() {
		var t;
		var e;
		var i = null == (t = this._instance) || null == (t = t.persistence) ? void 0 : t.get_property(Ci);
		return (null == i || null == (e = i.scriptConfig) ? void 0 : e.script) || "lazy-recorder";
	}
	Zs() {
		var t;
		var e;
		var i = this._instance.get_property(Ci);
		if (!i) return !1;
		try {
			e = "object" == typeof i ? i : JSON.parse(i);
		} catch (t) {
			return Ya.warn("persisted remote config for session recording is invalid and will be ignored", t), !1;
		}
		var r = null !== (t = e.cache_timestamp) && void 0 !== t ? t : Date.now();
		return 36e5 >= Date.now() - r;
	}
	Hs(t) {
		var e;
		var i;
		if (null == (e = h.__PosthogExtensions__) || !e.initSessionRecording) return Ya.warn("Called on script loaded before session recording is available. This can be caused by adblockers."), void this._instance.register_for_session({ [pr]: !0 });
		if (this.$s || (this.$s = null == (i = h.__PosthogExtensions__) ? void 0 : i.initSessionRecording(this._instance), this.$s._forceAllowLocalhostNetworkCapture = this._forceAllowLocalhostNetworkCapture), !this.Zs()) {
			if (this.Ns === Ja || this.Ns === Wa) return;
			this.Ns = Wa, Ya.info("persisted remote config is stale, requesting fresh config before starting"), new Gn(this._instance).load();
			return;
		}
		this.Ns = Ga, this.$s.start(t);
	}
	onRRwebEmit(t) {
		var e;
		null == (e = this.$s) || null == e.onRRwebEmit || e.onRRwebEmit(t);
	}
	overrideLinkedFlag() {
		var t;
		var e;
		this.$s || null == (e = this.ni) || e.register({ [Fi]: !0 }), null == (t = this.$s) || t.overrideLinkedFlag();
	}
	overrideSampling() {
		var t;
		var e;
		this.$s || null == (e = this.ni) || e.register({ [Ai]: !0 }), null == (t = this.$s) || t.overrideSampling();
	}
	overrideTrigger(t) {
		var e;
		var i;
		this.$s || null == (i = this.ni) || i.register({ ["url" === t ? Di : Ni]: !0 }), null == (e = this.$s) || e.overrideTrigger(t);
	}
	get sdkDebugProperties() {
		var t;
		return (null == (t = this.$s) ? void 0 : t.sdkDebugProperties) || { $recording_status: this.status };
	}
	tryAddCustomEvent(t, e) {
		var i;
		return !(null == (i = this.$s) || !i.tryAddCustomEvent(t, e));
	}
} };
var $l = {
	autocapture: class {
		constructor(t) {
			this.Gs = !1, this.Qs = null, this.Js = !1, this.instance = t, this.rageclicks = new Aa(t.config.rageclick), this.Ks = null;
		}
		initialize() {
			this.startIfEnabled();
		}
		get Se() {
			var t;
			var e;
			var i = V(this.instance.config.autocapture) ? this.instance.config.autocapture : {};
			return i.url_allowlist = null == (t = i.url_allowlist) ? void 0 : t.map(((t) => new RegExp(t))), i.url_ignorelist = null == (e = i.url_ignorelist) ? void 0 : e.map(((t) => new RegExp(t))), i;
		}
		Ys() {
			if (this.isBrowserSupported()) {
				if (t && r) {
					var e = (e) => {
						e = e || (null == t ? void 0 : t.event);
						try {
							this.Xs(e);
						} catch (t) {
							Da.error("Failed to capture event", t);
						}
					};
					if (Nr(r, "submit", e, { capture: !0 }), Nr(r, "change", e, { capture: !0 }), Nr(r, "click", e, { capture: !0 }), this.Se.capture_copied_text) {
						var i = (e) => {
							e = e || (null == t ? void 0 : t.event);
							try {
								this.Xs(e, Fa);
							} catch (t) {
								Da.error("Failed to capture copy/cut event", t);
							}
						};
						Nr(r, "copy", i, { capture: !0 }), Nr(r, "cut", i, { capture: !0 });
					}
				}
			} else Da.info("Disabling Automatic Event Collection because this browser is not supported");
		}
		startIfEnabled() {
			this.isEnabled && !this.Gs && (this.Ys(), this.Gs = !0);
		}
		onRemoteConfig(t) {
			t.elementsChainAsString && (this.Js = t.elementsChainAsString), this.instance.persistence && this.instance.persistence.register({ [xi]: !!t.autocapture_opt_out }), this.Qs = !!t.autocapture_opt_out, this.startIfEnabled();
		}
		setElementSelectors(t) {
			this.Ks = t;
		}
		getElementSelectors(t) {
			var e;
			var i = [];
			return null == (e = this.Ks) || e.forEach(((e) => {
				(null == r ? void 0 : r.querySelectorAll(e))?.forEach(((r) => {
					t === r && i.push(e);
				}));
			})), i;
		}
		get isEnabled() {
			var t;
			var e;
			var i = null == (t = this.instance.persistence) ? void 0 : t.props[xi];
			if (Y(this.Qs) && !tt(i) && !this.instance.Or()) return !1;
			var r = null !== (e = this.Qs) && void 0 !== e ? e : !!i;
			return !!this.instance.config.autocapture && !r;
		}
		Xs(e, i) {
			if (void 0 === i && (i = "$autocapture"), this.isEnabled) {
				var r;
				var s = ms(e);
				hs(s) && (s = s.parentNode || null), "$autocapture" === i && "click" === e.type && e instanceof MouseEvent && this.instance.config.rageclick && null != (r = this.rageclicks) && r.isRageClick(e.clientX, e.clientY, e.timeStamp || (/* @__PURE__ */ new Date()).getTime()) && Rs(s, this.instance.config.rageclick) && this.Xs(e, "$rageclick");
				var n = i === Fa;
				if (s && function(e, i, r, s, n, o) {
					var a;
					var l;
					var u;
					var h;
					var d;
					var v;
					if (void 0 === r && (r = void 0), !t || Ps(e)) return !1;
					if (null != (a = r) && a.url_allowlist && !fs(r.url_allowlist, o)) return !1;
					if (null != (l = r) && l.url_ignorelist && fs(r.url_ignorelist, o)) return !1;
					if (null != (u = r) && u.dom_event_allowlist) {
						var c = r.dom_event_allowlist;
						if (c && !c.some(((t) => i.type === t))) return !1;
					}
					var f = Os(e, s);
					var p = f.parentIsUsefulElement;
					var _ = f.targetElementList;
					if (!function(t, e) {
						var i = null == e ? void 0 : e.element_allowlist;
						if (W(i)) return !0;
						var r;
						var s = function(t) {
							if (i.some(((e) => t.tagName.toLowerCase() === e))) return { v: !0 };
						};
						for (var n of t) if (r = s(n)) return r.v;
						return !1;
					}(_, r)) return !1;
					if (!ys(_, null == (h = r) ? void 0 : h.css_selector_allowlist)) return !1;
					if (ys(_, null !== (d = null == (v = r) ? void 0 : v.css_selector_ignorelist) && void 0 !== d ? d : Es)) return !1;
					try {
						var g = t.getComputedStyle(e);
						if (g && "pointer" === g.getPropertyValue("cursor") && "click" === i.type) return !0;
					} catch (t) {}
					var m = e.tagName.toLowerCase();
					switch (m) {
						case "html": return !1;
						case "form": return (n || ["submit"]).indexOf(i.type) >= 0;
						case "input":
						case "select":
						case "textarea": return (n || ["change", "click"]).indexOf(i.type) >= 0;
						default: return p ? (n || ["click"]).indexOf(i.type) >= 0 : (n || ["click"]).indexOf(i.type) >= 0 && (bs.indexOf(m) > -1 || "true" === e.getAttribute("contenteditable"));
					}
				}(s, e, this.Se, n, n ? ["copy", "cut"] : void 0, this.instance)) {
					var o = La(s, {
						e,
						maskAllElementAttributes: this.instance.config.mask_all_element_attributes,
						maskAllText: this.instance.config.mask_all_text,
						elementAttributeIgnoreList: this.Se.element_attribute_ignorelist,
						elementsChainAsString: this.Js,
						disableCaptureUrlHashes: this.instance.config.disable_capture_url_hashes
					});
					var a = o.props;
					if (o.explicitNoCapture) return !1;
					var l = this.getElementSelectors(s);
					if (l && l.length > 0 && (a.$element_selectors = l), i === Fa) {
						var u;
						var h = _s(null == t || null == (u = t.getSelection()) ? void 0 : u.toString());
						var d = e.type || "clipboard";
						if (!h) return !1;
						a.$selected_content = h, a.$copy_type = d;
					}
					return this.instance.capture(i, a), !0;
				}
			}
		}
		isBrowserSupported() {
			return q(null == r ? void 0 : r.querySelectorAll);
		}
	},
	historyAutocapture: class {
		constructor(e) {
			var i;
			this._instance = e, this.eo = (null == t || null == (i = t.location) ? void 0 : i.pathname) || "";
		}
		initialize() {
			this.startIfEnabled();
		}
		get isEnabled() {
			return "history_change" === this._instance.config.capture_pageview;
		}
		startIfEnabled() {
			this.isEnabled && (fi.info("History API monitoring enabled, starting..."), this.monitorHistoryChanges());
		}
		stop() {
			this.ro && this.ro(), this.ro = void 0, fi.info("History API monitoring stopped");
		}
		monitorHistoryChanges() {
			t && t.history && (this.io("pushState"), this.io("replaceState"), this.no());
		}
		io(e) {
			var i;
			if (t && (null == (i = t.history[e]) || !i.__posthog_wrapped__)) {
				var r = this;
				(function(t, e, i) {
					try {
						if (!(e in t)) return Ba;
						var r = { next: t[e] };
						var s = i((function() {
							for (var t = arguments.length, e = new Array(t), i = 0; t > i; i++) e[i] = arguments[i];
							return r.next.apply(this, e);
						}));
						return q(s) && (s.prototype = s.prototype || {}, Object.defineProperties(s, {
							__posthog_wrapped__: {
								enumerable: !1,
								value: !0
							},
							__posthog_layer__: {
								enumerable: !1,
								value: r
							}
						})), t[e] = s, () => {
							if (t[e] !== s) for (var i = t[e]; q(i) && i.__posthog_layer__;) {
								var n = i.__posthog_layer__;
								if (n.next === s) return void (n.next = r.next);
								i = n.next;
							}
							else t[e] = r.next;
						};
					} catch (t) {
						return Ba;
					}
				})(t.history, e, ((t) => function(i, s, n) {
					t.call(this, i, s, n), r.so(e);
				}));
			}
		}
		so(e) {
			try {
				var i;
				var r = null == t || null == (i = t.location) ? void 0 : i.pathname;
				if (!r) return;
				r !== this.eo && this.isEnabled && this._instance.capture(Sr, { navigation_type: e }), this.eo = r;
			} catch (t) {
				fi.error("Error capturing " + e + " pageview", t);
			}
		}
		no() {
			if (!this.ro) {
				var e = () => {
					this.so("popstate");
				};
				Nr(t, "popstate", e), this.ro = () => {
					t && t.removeEventListener("popstate", e);
				};
			}
		}
	},
	heatmaps: class {
		get Se() {
			return this.instance.config;
		}
		constructor(t) {
			var e;
			this.oo = !1, this.Gs = !1, this.ao = null, this.instance = t, this.oo = !(null == (e = this.instance.persistence) || !e.props[Si]), this.rageclicks = new Aa(t.config.rageclick);
		}
		initialize() {
			this.startIfEnabled();
		}
		get flushIntervalMilliseconds() {
			var t = 5e3;
			return V(this.Se.capture_heatmaps) && this.Se.capture_heatmaps.flush_interval_milliseconds && (t = this.Se.capture_heatmaps.flush_interval_milliseconds), t;
		}
		get isEnabled() {
			return Q(this.Se.capture_heatmaps) ? Q(this.Se.enable_heatmaps) ? this.oo : this.Se.enable_heatmaps : !1 !== this.Se.capture_heatmaps;
		}
		startIfEnabled() {
			if (this.isEnabled) {
				if (this.Gs) return;
				Qa.info("starting..."), this.lo(), this.ke();
			} else {
				var t;
				clearInterval(null !== (t = this.ao) && void 0 !== t ? t : void 0), this.uo(), this.getAndClearBuffer();
			}
		}
		onRemoteConfig(t) {
			if ("heatmaps" in t) {
				var e = !!t.heatmaps;
				this.instance.persistence && this.instance.persistence.register({ [Si]: e }), this.oo = e, this.startIfEnabled();
			}
		}
		getAndClearBuffer() {
			var t = this.R;
			return this.R = void 0, t;
		}
		ho(t) {
			this.fe(t.originalEvent, "deadclick");
		}
		ke() {
			this.ao && clearInterval(this.ao), this.ao = "visible" === (null == r ? void 0 : r.visibilityState) ? setInterval(this.Zr.bind(this), this.flushIntervalMilliseconds) : null;
		}
		lo() {
			t && r && (this.do = this.Zr.bind(this), Nr(t, xr, this.do), this.co = (e) => this.fe(e || (null == t ? void 0 : t.event)), Nr(r, "click", this.co, { capture: !0 }), this.vo = (e) => this.fo(e || (null == t ? void 0 : t.event)), Nr(r, "mousemove", this.vo, { capture: !0 }), this.po = new Ws(this.instance, Vs, this.ho.bind(this)), this.po.startIfEnabledOrStop(), this.mo = this.ke.bind(this), Nr(r, Er, this.mo), this.Gs = !0);
		}
		uo() {
			var e;
			t && r && (this.do && t.removeEventListener(xr, this.do), this.co && r.removeEventListener("click", this.co, { capture: !0 }), this.vo && r.removeEventListener("mousemove", this.vo, { capture: !0 }), this.mo && r.removeEventListener(Er, this.mo), clearTimeout(this.yo), null == (e = this.po) || e.stop(), this.Gs = !1);
		}
		bo(e, i) {
			var r = this.instance.scrollManager.scrollY();
			var s = this.instance.scrollManager.scrollX();
			var n = this.instance.scrollManager.scrollElement();
			var o = function(e, i, r) {
				for (var s = e; s && ls(s) && !us(s, "body");) {
					if (s === r) return !1;
					var n = void 0;
					try {
						var o;
						var a;
						var l;
						n = null == (o = null !== (a = null == (l = s.ownerDocument) ? void 0 : l.defaultView) && void 0 !== a ? a : t) ? void 0 : o.getComputedStyle(s).position;
					} catch (t) {
						return !1;
					}
					if (D(i, n)) return !0;
					s = ws(s);
				}
				return !1;
			}(ms(e), ["fixed", "sticky"], n);
			return {
				x: e.clientX + (o ? 0 : s),
				y: e.clientY + (o ? 0 : r),
				target_fixed: o,
				type: i
			};
		}
		fe(t, e) {
			var i;
			if (void 0 === e && (e = "click"), !as(t.target) && Xa(t)) {
				var r = this.bo(t, e);
				null != (i = this.rageclicks) && i.isRageClick(t.clientX, t.clientY, (/* @__PURE__ */ new Date()).getTime()) && Rs(ms(t), this.instance.config.rageclick) && this.Wt(_({}, r, { type: "rageclick" })), this.Wt(r);
			}
		}
		fo(t) {
			!as(t.target) && Xa(t) && (clearTimeout(this.yo), this.yo = setTimeout((() => {
				this.Wt(this.bo(t, "mousemove"));
			}), 500));
		}
		Wt(e) {
			if (t) {
				var i = this.Se.disable_capture_url_hashes ? me(t.location.href) : t.location.href;
				var r = this.Se.custom_personal_data_properties;
				var n = on(i, this.Se.mask_personal_data_properties ? [...dn, ...r || []] : [], cn);
				this.R = this.R || {}, this.R[n] || (this.R[n] = []), this.R[n].push(e);
			}
		}
		Zr() {
			this.R && !G(this.R) && this.instance.capture("$$heatmap", { $heatmap_data: this.getAndClearBuffer() });
		}
	},
	deadClicksAutocapture: Ws,
	webVitalsAutocapture: class {
		constructor(t) {
			var e;
			this.oo = !1, this.Gs = !1, this.R = {
				url: void 0,
				metrics: [],
				firstMetricTimestamp: void 0
			}, this._o = () => {
				clearTimeout(this.wo), 0 !== this.R.metrics.length && (this._instance.capture("$web_vitals", this.R.metrics.reduce(((t, e) => _({}, t, {
					["$web_vitals_" + e.name + "_event"]: _({}, e),
					["$web_vitals_" + e.name + "_value"]: e.value
				})), {})), this.R = {
					url: void 0,
					metrics: [],
					firstMetricTimestamp: void 0
				});
			}, this.xo = (t) => {
				var e;
				this.R = this.R || {
					url: void 0,
					metrics: [],
					firstMetricTimestamp: void 0
				};
				var i = this.ko();
				if (!W(i)) if (Q(null == t ? void 0 : t.name) || Q(null == t ? void 0 : t.value)) Ha.error("Invalid metric received", t);
				else if (!this.So || this.So > t.value) {
					this.R.url !== i && (this._o(), this.wo = setTimeout(this._o, this.flushToCaptureTimeoutMs)), W(this.R.url) && (this.R.url = i), this.R.firstMetricTimestamp = W(this.R.firstMetricTimestamp) ? Date.now() : this.R.firstMetricTimestamp, t.attribution && t.attribution.interactionTargetElement && (t.attribution.interactionTargetElement = void 0);
					var r = null == (e = this._instance.sessionManager) ? void 0 : e.checkAndGetSessionAndWindowId(!0);
					var s = _({}, t, {
						$current_url: i,
						timestamp: Date.now()
					});
					W(r) || (s.$session_id = r.sessionId, s.$window_id = r.windowId), this.R.metrics.push(s), this.R.metrics.length === this.allowedMetrics.length && this._o();
				} else Ha.error("Ignoring metric with value >= " + this.So, t);
			}, this.Co = () => {
				if (!this.Gs) {
					var t;
					var e;
					var i;
					var r;
					var s = h.__PosthogExtensions__;
					if (!W(s) && !W(s.postHogWebVitalsCallbacks)) {
						var n = s.postHogWebVitalsCallbacks;
						t = n.onLCP, e = n.onCLS, i = n.onFCP, r = n.onINP;
					}
					t && e && i && r ? (this.allowedMetrics.indexOf("LCP") > -1 && t(this.xo.bind(this)), this.allowedMetrics.indexOf("CLS") > -1 && e(this.xo.bind(this)), this.allowedMetrics.indexOf("FCP") > -1 && i(this.xo.bind(this)), this.allowedMetrics.indexOf("INP") > -1 && r(this.xo.bind(this)), this.Gs = !0) : Ha.error("web vitals callbacks not loaded - not starting");
				}
			}, this._instance = t, this.oo = !(null == (e = this._instance.persistence) || !e.props[Ri]), this.startIfEnabled();
		}
		get Io() {
			return this._instance.config.capture_performance;
		}
		get allowedMetrics() {
			var t;
			var e;
			var i = V(this.Io) ? null == (t = this.Io) ? void 0 : t.web_vitals_allowed_metrics : void 0;
			return Q(i) ? (null == (e = this._instance.persistence) ? void 0 : e.props[Ii]) || [
				"CLS",
				"FCP",
				"INP",
				"LCP"
			] : i;
		}
		get flushToCaptureTimeoutMs() {
			return (V(this.Io) ? this.Io.web_vitals_delayed_flush_ms : void 0) || 5e3;
		}
		get useAttribution() {
			var t = V(this.Io) ? this.Io.web_vitals_attribution : void 0;
			return null != t && t;
		}
		get So() {
			var t = V(this.Io) && X(this.Io.__web_vitals_max_value) ? this.Io.__web_vitals_max_value : qa;
			return t > 0 && 6e4 >= t ? qa : t;
		}
		get isEnabled() {
			var t = null == s ? void 0 : s.protocol;
			if ("http:" !== t && "https:" !== t) return Ha.info("Web Vitals are disabled on non-http/https protocols"), !1;
			var e = V(this.Io) ? this.Io.web_vitals : tt(this.Io) ? this.Io : void 0;
			return tt(e) ? e : this.oo;
		}
		startIfEnabled() {
			this.isEnabled && !this.Gs && (Ha.info("enabled, starting..."), this.Ue(this.Co));
		}
		onRemoteConfig(t) {
			if ("capturePerformance" in t) {
				var e = V(t.capturePerformance) && !!t.capturePerformance.web_vitals;
				var i = V(t.capturePerformance) ? t.capturePerformance.web_vitals_allowed_metrics : void 0;
				this._instance.persistence && (this._instance.persistence.register({ [Ri]: e }), this._instance.persistence.register({ [Ii]: i })), this.oo = e, this.startIfEnabled();
			}
		}
		Ue(t) {
			var e;
			var i;
			null != (e = h.__PosthogExtensions__) && e.postHogWebVitalsCallbacks ? t() : null == (i = h.__PosthogExtensions__) || null == i.loadExternalDependency || i.loadExternalDependency(this._instance, this.useAttribution ? "web-vitals-with-attribution" : "web-vitals", ((e) => {
				e ? Ha.error("failed to load script", e) : t();
			}));
		}
		ko() {
			var e = t ? this._instance.config.disable_capture_url_hashes ? me(t.location.href) : t.location.href : void 0;
			if (e) {
				var i = this._instance.config.custom_personal_data_properties;
				return on(e, this._instance.config.mask_personal_data_properties ? [...dn, ...i || []] : [], cn);
			}
			Ha.error("Could not determine current URL");
		}
	}
};
var Rl = {
	exceptionObserver: class {
		constructor(e) {
			var i;
			var r;
			var s;
			var n;
			var o;
			var a;
			this.Co = () => {
				var e;
				if (t && this.isEnabled && null != (e = h.__PosthogExtensions__) && e.errorWrappingFunctions) {
					var i = h.__PosthogExtensions__.errorWrappingFunctions.wrapOnError;
					var r = h.__PosthogExtensions__.errorWrappingFunctions.wrapUnhandledRejection;
					var s = h.__PosthogExtensions__.errorWrappingFunctions.wrapConsoleError;
					try {
						!this.To && this.Se.capture_unhandled_errors && (this.To = i(this.captureException.bind(this))), !this.Mo && this.Se.capture_unhandled_rejections && (this.Mo = r(this.captureException.bind(this))), !this.Eo && this.Se.capture_console_errors && (this.Eo = s(this.captureException.bind(this)));
					} catch (t) {
						ja.error("failed to start", t), this.Ro();
					}
				}
			}, this._instance = e, this.Po = !(null == (i = this._instance.persistence) || !i.props[ki]), this.Oo = new dt(_({}, (void 0 === (r = this._instance.config.error_tracking) && (r = {}), {
				refillRate: null !== (s = null !== (n = r.exceptionRateLimiterRefillRate) && void 0 !== n ? n : r.__exceptionRateLimiterRefillRate) && void 0 !== s ? s : 1,
				bucketSize: null !== (o = null !== (a = r.exceptionRateLimiterBucketSize) && void 0 !== a ? a : r.__exceptionRateLimiterBucketSize) && void 0 !== o ? o : 10
			}), {
				refillInterval: 1e4,
				it: ja
			})), this.Se = this.Fo(), this.startIfEnabledOrStop();
		}
		Fo() {
			var t = this._instance.config.capture_exceptions;
			var e = {
				capture_unhandled_errors: !1,
				capture_unhandled_rejections: !1,
				capture_console_errors: !1
			};
			return V(t) ? e = _({}, e, t) : (W(t) ? this.Po : t) && (e = _({}, e, {
				capture_unhandled_errors: !0,
				capture_unhandled_rejections: !0
			})), e;
		}
		get isEnabled() {
			return this.Se.capture_console_errors || this.Se.capture_unhandled_errors || this.Se.capture_unhandled_rejections;
		}
		startIfEnabledOrStop() {
			this.isEnabled ? (ja.info("enabled"), this.Ro(), this.Ue(this.Co)) : this.Ro();
		}
		Ue(t) {
			var e;
			var i;
			null != (e = h.__PosthogExtensions__) && e.errorWrappingFunctions ? t() : null == (i = h.__PosthogExtensions__) || null == i.loadExternalDependency || i.loadExternalDependency(this._instance, "exception-autocapture", ((e) => {
				if (e) return ja.error("failed to load script", e);
				t();
			}));
		}
		Ro() {
			var t;
			var e;
			var i;
			null == (t = this.To) || t.call(this), this.To = void 0, null == (e = this.Mo) || e.call(this), this.Mo = void 0, null == (i = this.Eo) || i.call(this), this.Eo = void 0;
		}
		onRemoteConfig(t) {
			"autocaptureExceptions" in t && (this.Po = !!t.autocaptureExceptions || !1, this._instance.persistence && this._instance.persistence.register({ [ki]: this.Po }), this.Se = this.Fo(), this.startIfEnabledOrStop());
		}
		onConfigChange() {
			this.Se = this.Fo();
		}
		captureException(t) {
			var e;
			var i;
			var r;
			var s = null !== (e = null == t || null == (i = t.$exception_list) || null == (i = i[0]) ? void 0 : i.type) && void 0 !== e ? e : "Exception";
			this.Oo.consumeRateLimit(s) ? ja.info("Skipping exception capture because of client rate limiting.", { exception: s }) : null == (r = this._instance.exceptions) || r.sendExceptionEvent(t);
		}
	},
	exceptions: class {
		constructor(t) {
			var e;
			var i;
			this.Lo = [], this.Ao = new Ne([
				new Ke(),
				new ni(),
				new Qe(),
				new Ye(),
				new ri(),
				new ii(),
				new Ze(),
				new si()
			], function(t) {
				for (var e = arguments.length, i = new Array(e > 1 ? e - 1 : 0), r = 1; e > r; r++) i[r - 1] = arguments[r];
				return function(e, r) {
					void 0 === r && (r = 0);
					for (var s = [], n = e.split("\n"), o = r; n.length > o; o++) {
						var a = n[o];
						if (1024 >= a.length) {
							var l = Je.test(a) ? a.replace(Je, "$1") : a;
							if (!l.match(/\S*Error: /)) {
								for (var u of i) {
									var h = u(l, t);
									if (h) {
										s.push(h);
										break;
									}
								}
								if (s.length >= 50) break;
							}
						}
					}
					return function(t) {
						if (!t.length) return [];
						var e = Array.from(t);
						return e.reverse(), e.slice(0, 50).map(((t) => {
							return _({}, t, {
								filename: t.filename || (i = e, i[i.length - 1] || {}).filename,
								function: t.function || Ue
							});
							var i;
						}));
					}(s);
				};
			}("web:javascript", qe, We)), this._instance = t, this.Lo = null !== (e = null == (i = this._instance.persistence) ? void 0 : i.get_property(Ti)) && void 0 !== e ? e : [], this.$o = hi(this.No()), this.Do = new di(this.$o);
		}
		onConfigChange() {
			this.$o = hi(this.No()), this.Do.setConfig(this.$o);
		}
		onRemoteConfig(t) {
			var e;
			var i;
			var r;
			if ("errorTracking" in t) {
				var s = null !== (e = null == (i = t.errorTracking) ? void 0 : i.suppressionRules) && void 0 !== e ? e : [];
				var n = null == (r = t.errorTracking) ? void 0 : r.captureExtensionExceptions;
				this.Lo = s, this._instance.persistence && this._instance.persistence.register({
					[Ti]: this.Lo,
					[$i]: n
				});
			}
		}
		get qo() {
			var t;
			var e = !!this._instance.get_property($i);
			var i = this._instance.config.error_tracking.captureExtensionExceptions;
			return null !== (t = null != i ? i : e) && void 0 !== t && t;
		}
		buildProperties(t, e) {
			return this.Ao.buildFromUnknown(t, {
				syntheticException: null == e ? void 0 : e.syntheticException,
				mechanism: { handled: null == e ? void 0 : e.handled }
			});
		}
		addExceptionStep(t, e) {
			if (this.$o.enabled) try {
				if (!J(t) || 0 === t.trim().length) return void ml.warn("Ignoring exception step because message must be a non-empty string");
				var i = function(t) {
					if (!t) return {
						sanitizedProperties: {},
						droppedKeys: []
					};
					var e = [];
					return {
						sanitizedProperties: Object.keys(t).reduce(((i, r) => li.has(r) ? (e.push(r), i) : (i[r] = t[r], i)), {}),
						droppedKeys: e
					};
				}(this.jo(e));
				var r = i.sanitizedProperties;
				var s = i.droppedKeys;
				s.length > 0 && ml.warn("Ignoring reserved exception step fields", { droppedKeys: s }), this.Do.add(_({
					[oi]: t,
					[ai]: (/* @__PURE__ */ new Date()).toISOString()
				}, r));
			} catch (t) {
				ml.error("Failed to add exception step. Ignoring breadcrumb.", t);
			}
		}
		sendExceptionEvent(t) {
			try {
				var e = t.$exception_list;
				if (this.Ho(e)) {
					if (this.Bo(e)) return this.Uo("Exception dropped: matched a suppression rule"), void ml.info("Skipping exception capture because a suppression rule matched");
					if (!this.qo && this.zo(e)) return this.Uo("Exception dropped: thrown by a browser extension"), void ml.info("Skipping exception capture because it was thrown by an extension");
					if (!this._instance.config.error_tracking.__capturePostHogExceptions && this.Vo(e)) return this.Uo("Exception dropped: thrown by the PostHog SDK"), void ml.info("Skipping exception capture because it was thrown by the PostHog SDK");
				}
				var i = this.$o.enabled && Q(t.$exception_steps) ? this.Wo(t) : t;
				try {
					var r = this._instance.capture("$exception", i, {
						_noTruncate: !0,
						_batchKey: "exceptionEvent",
						hn: !0
					});
					return r && this.Do.clear(), r;
				} catch (t) {
					ml.error("Failed to capture exception event. Dropping this exception.", t), this.Do.clear();
					return;
				}
			} catch (t) {
				ml.error("Failed to process exception event. Ignoring this exception.", t);
				return;
			}
		}
		Wo(t) {
			try {
				var e = this.Do.getAttachable();
				return 0 === e.length ? t : _({}, t, { $exception_steps: e });
			} catch (e) {
				return ml.error("Failed to read buffered exception steps. Capturing exception without steps.", e), t;
			}
		}
		Uo(t) {
			this.$o.enabled && this.Do.add({
				[oi]: t,
				[ai]: (/* @__PURE__ */ new Date()).toISOString()
			});
		}
		jo(t) {
			return V(t) ? _({}, t) : {};
		}
		No() {
			var t;
			var e;
			return null !== (t = null == (e = this._instance.config.error_tracking) ? void 0 : e.exception_steps) && void 0 !== t ? t : {};
		}
		Bo(t) {
			if (0 === t.length) return !1;
			var e = t.reduce(((t, e) => {
				var i = e.type;
				var r = e.value;
				return J(i) && i.length > 0 && t.$exception_types.push(i), J(r) && r.length > 0 && t.$exception_values.push(r), t;
			}), {
				$exception_types: [],
				$exception_values: []
			});
			return this.Lo.some(((t) => {
				var i = t.values.map(((t) => {
					var i;
					var r = sa[t.operator];
					var s = H(t.value) ? t.value : [t.value];
					var n = null !== (i = e[t.key]) && void 0 !== i ? i : [];
					return s.length > 0 && r(s, n);
				}));
				return "OR" === t.type ? i.some(Boolean) : i.every(Boolean);
			}));
		}
		zo(t) {
			return t.flatMap(((t) => {
				var e;
				var i;
				return null !== (e = null == (i = t.stacktrace) ? void 0 : i.frames) && void 0 !== e ? e : [];
			})).some(((t) => t.filename && t.filename.startsWith("chrome-extension://")));
		}
		Vo(t) {
			if (t.length > 0) {
				var e;
				var i;
				var r;
				var s;
				var n = null !== (e = null == (i = t[0].stacktrace) ? void 0 : i.frames) && void 0 !== e ? e : [];
				var o = n[n.length - 1];
				return null !== (r = null == o || null == (s = o.filename) ? void 0 : s.includes("posthog.com/static")) && void 0 !== r && r;
			}
			return !1;
		}
		Ho(t) {
			return !Q(t) && H(t);
		}
	}
};
var Pl = _({ productTours: class {
	get ni() {
		return this._instance.persistence;
	}
	constructor(t) {
		this.Zo = null, this.Go = null, this._instance = t;
	}
	initialize() {
		this.loadIfEnabled();
	}
	onRemoteConfig(t) {
		if ("productTours" in t) {
			var e;
			var i;
			if (this.ni && this.ni.register({ [Oi]: !!t.productTours }), !tl(this._instance)) return !this.Zo && Q(null == (e = this.ni) ? void 0 : e.props[Zi]) || Za.info("product tours disabled; stopping and clearing cached tours"), null == (i = this.Zo) || i.stop(), this.Zo = null, void this.clearCache();
			this.loadIfEnabled();
		}
	}
	loadIfEnabled() {
		!this.Zo && tl(this._instance) && this.Ue((() => this.Qo()));
	}
	Ue(t) {
		var e;
		var i;
		null != (e = h.__PosthogExtensions__) && e.generateProductTours ? t() : null == (i = h.__PosthogExtensions__) || null == i.loadExternalDependency || i.loadExternalDependency(this._instance, "product-tours", ((e) => {
			e ? Za.error("Could not load product tours script", e) : t();
		}));
	}
	Qo() {
		var t;
		!this.Zo && null != (t = h.__PosthogExtensions__) && t.generateProductTours && (this.Zo = h.__PosthogExtensions__.generateProductTours(this._instance, !0));
	}
	getProductTours(t, e) {
		if (void 0 === e && (e = !1), !H(this.Go) || e) {
			var i = this.ni;
			if (i) {
				var r = i.props[Zi];
				if (H(r) && !e) return this.Go = r, void t(r, { isLoaded: !0 });
			}
			this._instance._send_request({
				url: this._instance.requestRouter.endpointFor("api", "/api/product_tours/?token=" + this._instance.config.token),
				method: "GET",
				callback: (e) => {
					if (tl(this._instance)) {
						var r = e.statusCode;
						if (200 !== r || !e.json) {
							var s = "Product Tours API could not be loaded, status: " + r;
							Za.error(s), t([], {
								isLoaded: !1,
								error: s
							});
							return;
						}
						var n = H(e.json.product_tours) ? e.json.product_tours : [];
						this.Go = n, i && i.register({ [Zi]: n }), t(n, { isLoaded: !0 });
					} else t([], { isLoaded: !0 });
				}
			});
		} else t(this.Go, { isLoaded: !0 });
	}
	getActiveProductTours(t) {
		Q(this.Zo) ? t([], {
			isLoaded: !1,
			error: "Product tours not loaded"
		}) : this.Zo.getActiveProductTours(t);
	}
	showProductTour(t) {
		var e;
		null == (e = this.Zo) || e.showTourById(t);
	}
	previewTour(t) {
		this.Zo ? this.Zo.previewTour(t) : this.Ue((() => {
			var e;
			this.Qo(), null == (e = this.Zo) || e.previewTour(t);
		}));
	}
	dismissProductTour() {
		var t;
		null == (t = this.Zo) || t.dismissTour("user_clicked_skip");
	}
	nextStep() {
		var t;
		null == (t = this.Zo) || t.nextStep();
	}
	previousStep() {
		var t;
		null == (t = this.Zo) || t.previousStep();
	}
	clearCache() {
		var t;
		this.Go = null, null == (t = this.ni) || t.unregister(Zi);
	}
	resetTour(t) {
		var e;
		null == (e = this.Zo) || e.resetTour(t);
	}
	resetAllTours() {
		var t;
		null == (t = this.Zo) || t.resetAllTours();
	}
	cancelPendingTour(t) {
		var e;
		null == (e = this.Zo) || e.cancelPendingTour(t);
	}
} }, kl);
var Ol = { siteApps: class {
	constructor(t) {
		this.Jo = 0, this._instance = t, this.Ko = [], this.apps = {};
	}
	get isEnabled() {
		return !!this._instance.config.opt_in_site_apps;
	}
	Yo(t, e) {
		if (e) {
			var i = this.globalsForEvent(e);
			this.Ko.push(i), this.Ko.length > 1e3 && (this.Ko = this.Ko.slice(10));
		}
	}
	get siteAppLoaders() {
		var t;
		return null == (t = h._POSTHOG_REMOTE_CONFIG) || null == (t = t[this._instance.config.token]) ? void 0 : t.siteApps;
	}
	initialize() {
		if (this.isEnabled) {
			var t = this._instance._addCaptureHook(this.Yo.bind(this));
			this.Xo = () => {
				t(), this.Ko = [], this.Xo = void 0;
			};
		}
	}
	globalsForEvent(t) {
		var e;
		var i;
		var r;
		var s;
		var n;
		var o;
		var a;
		if (!t) throw new Error("Event payload is required");
		var l = {};
		var u = this._instance.get_property("$groups") || [];
		var h = this._instance.get_property("$stored_group_properties") || {};
		for (var d of Object.entries(h)) {
			var v = d[0];
			l[v] = {
				id: u[v],
				type: v,
				properties: d[1]
			};
		}
		var c = t.$set_once;
		var f = t.$set;
		return {
			event: _({}, g(t, el), {
				properties: _({}, t.properties, f ? { $set: _({}, null !== (e = null == (i = t.properties) ? void 0 : i.$set) && void 0 !== e ? e : {}, f) } : {}, c ? { $set_once: _({}, null !== (r = null == (s = t.properties) ? void 0 : s.$set_once) && void 0 !== r ? r : {}, c) } : {}),
				elements_chain: null !== (n = null == (o = t.properties) ? void 0 : o.$elements_chain) && void 0 !== n ? n : "",
				distinct_id: null == (a = t.properties) ? void 0 : a.distinct_id
			}),
			person: { properties: this._instance.get_property("$stored_person_properties") },
			groups: l
		};
	}
	ta(t) {
		var e;
		var i = null == (e = t.tagName) ? void 0 : e.toLowerCase();
		return "style" === i && this._instance.config.prepare_external_dependency_stylesheet ? this._instance.config.prepare_external_dependency_stylesheet(t) || (il.error("prepare_external_dependency_stylesheet returned null"), null) : "script" === i && this._instance.config.prepare_external_dependency_script ? this._instance.config.prepare_external_dependency_script(t) || (il.error("prepare_external_dependency_script returned null"), null) : t;
	}
	ea() {
		var t;
		var e;
		var i;
		var s;
		var n;
		var o;
		var a;
		var l;
		if (!this._instance.config.prepare_external_dependency_stylesheet && !this._instance.config.prepare_external_dependency_script) return () => {};
		var u = null == r ? void 0 : r.defaultView;
		var h = null == u || null == (t = u.Node) ? void 0 : t.prototype;
		if (!u || !h) return () => {};
		if (this.Jo++, this.ra) return this.ia();
		var d = [];
		var v = this;
		var c = /* @__PURE__ */ new WeakSet();
		var f = (t, e, i) => {
			if (null != t && t[e]) {
				var r = t[e];
				t[e] = i(r), d.push((() => {
					t[e] = r;
				}));
			}
		};
		var p = (t) => {
			if (c.has(t)) return t;
			var e = v.ta(t);
			return e && c.add(e), e;
		};
		var _ = (t) => t.map(((t) => "string" == typeof t ? t : p(t))).filter(((t) => !Y(t)));
		return f(h, "appendChild", ((t) => function(e) {
			var i = p(e);
			return i ? t.call(this, i) : e;
		})), f(h, "insertBefore", ((t) => function(e, i) {
			var r = p(e);
			return r ? t.call(this, r, i) : e;
		})), f(h, "replaceChild", ((t) => function(e, i) {
			var r = p(e);
			return r ? t.call(this, r, i) : i;
		})), [
			null == (e = u.Element) ? void 0 : e.prototype,
			null == (i = u.Document) ? void 0 : i.prototype,
			null == (s = u.DocumentFragment) ? void 0 : s.prototype
		].forEach(((t) => {
			f(t, "append", ((t) => function() {
				for (var e = arguments.length, i = new Array(e), r = 0; e > r; r++) i[r] = arguments[r];
				return t.apply(this, _(i));
			})), f(t, "prepend", ((t) => function() {
				for (var e = arguments.length, i = new Array(e), r = 0; e > r; r++) i[r] = arguments[r];
				return t.apply(this, _(i));
			}));
		})), [
			null == (n = u.Element) ? void 0 : n.prototype,
			null == (o = u.CharacterData) ? void 0 : o.prototype,
			null == (a = u.DocumentType) ? void 0 : a.prototype
		].forEach(((t) => {
			f(t, "before", ((t) => function() {
				for (var e = arguments.length, i = new Array(e), r = 0; e > r; r++) i[r] = arguments[r];
				return t.apply(this, _(i));
			})), f(t, "after", ((t) => function() {
				for (var e = arguments.length, i = new Array(e), r = 0; e > r; r++) i[r] = arguments[r];
				return t.apply(this, _(i));
			})), f(t, "replaceWith", ((t) => function() {
				for (var e = arguments.length, i = new Array(e), r = 0; e > r; r++) i[r] = arguments[r];
				var s = _(i);
				return i.length && !s.length ? void 0 : t.apply(this, s);
			}));
		})), f(null == (l = u.Element) ? void 0 : l.prototype, "insertAdjacentElement", ((t) => function(e, i) {
			var r = p(i);
			return r ? t.call(this, e, r) : null;
		})), this.ra = () => {
			d.forEach(((t) => t())), this.ra = void 0;
		}, this.ia();
	}
	ia() {
		var t = !1;
		return () => {
			var e;
			t || (t = !0, this.Jo--, 0 === this.Jo && (null == (e = this.ra) || e.call(this)));
		};
	}
	na(t, e) {
		void 0 === e && (e = !0);
		var i = this.ea();
		try {
			var r = t(i);
			return e && i(), r;
		} catch (t) {
			throw i(), t;
		}
	}
	setupSiteApp(t) {
		var e = this.apps[t.id];
		var i = () => {
			var i;
			!e.errored && this.Ko.length && (il.info("Processing " + this.Ko.length + " events for site app with id " + t.id), this.Ko.forEach(((t) => this.na((() => null == e.processEvent ? void 0 : e.processEvent(t))))), e.processedBuffer = !0), Object.values(this.apps).every(((t) => t.processedBuffer || t.errored)) && (null == (i = this.Xo) || i.call(this));
		};
		var r = !1;
		var s = (s) => {
			e.errored = !s, e.loaded = !0, il.info("Site app with id " + t.id + " " + (s ? "loaded" : "errored")), r && i();
		};
		try {
			var n = this.na(((e) => t.init({
				posthog: this._instance,
				callback(t) {
					e(), s(t);
				}
			})), !1).processEvent;
			n && (e.processEvent = n), r = !0;
		} catch (e) {
			il.error(rl + t.id, e), s(!1);
		}
		if (r && e.loaded) try {
			i();
		} catch (i) {
			il.error("Error while processing buffered events PostHog app with config id " + t.id, i), e.errored = !0;
		}
	}
	sa() {
		var t = this.siteAppLoaders || [];
		for (var e of t) this.apps[e.id] = {
			id: e.id,
			loaded: !1,
			errored: !1,
			processedBuffer: !1
		};
		for (var i of t) this.setupSiteApp(i);
	}
	oa(t) {
		var e = this;
		if (0 !== Object.keys(this.apps).length) {
			var i = this.globalsForEvent(t);
			var r = function(r) {
				try {
					e.na((() => null == r.processEvent ? void 0 : r.processEvent(i)));
				} catch (e) {
					il.error("Error while processing event " + t.event + " for site app " + r.id, e);
				}
			};
			for (var s of Object.values(this.apps)) r(s);
		}
	}
	onRemoteConfig(t) {
		var e;
		var i;
		var r;
		var s = this;
		if (null != (e = this.siteAppLoaders) && e.length) return this.isEnabled ? (this.sa(), void this._instance.on("eventCaptured", ((t) => this.oa(t)))) : void il.error("PostHog site apps are disabled. Enable the \"opt_in_site_apps\" config to proceed.");
		if (null == (i = this.Xo) || i.call(this), null != (r = t.siteApps) && r.length) if (this.isEnabled) {
			var n = function() {
				var t;
				var e = o.id;
				var i = o.url;
				h["__$$ph_site_app_" + e] = s._instance, null == (t = h.__PosthogExtensions__) || null == t.loadSiteApp || t.loadSiteApp(s._instance, i, ((t) => {
					if (t) return il.error(rl + e, t);
				}));
			};
			for (var o of t.siteApps) n();
		} else il.error("PostHog site apps are disabled. Enable the \"opt_in_site_apps\" config to proceed.");
	}
} };
var Il = { tracingHeaders: class {
	constructor(t) {
		this.aa = void 0, this.la = void 0, this.ua = void 0, this.Co = () => {
			var t;
			var e;
			var i = this.ha();
			i ? (W(this.aa) && (this.aa = null == (t = h.__PosthogExtensions__) || null == (t = t.tracingHeadersPatchFns) ? void 0 : t._patchXHR(i, (() => this._instance.get_distinct_id()), this._instance.sessionManager)), W(this.la) && (this.la = null == (e = h.__PosthogExtensions__) || null == (e = e.tracingHeadersPatchFns) ? void 0 : e._patchFetch(i, (() => this._instance.get_distinct_id()), this._instance.sessionManager))) : this.Ro();
		}, this._instance = t;
	}
	initialize() {
		this.startIfEnabledOrStop();
	}
	Ue(t) {
		var e;
		var i;
		null != (e = h.__PosthogExtensions__) && e.tracingHeadersPatchFns ? t() : null == (i = h.__PosthogExtensions__) || null == i.loadExternalDependency || i.loadExternalDependency(this._instance, "tracing-headers", ((e) => {
			if (e) return za.error("failed to load script", e);
			t();
		}));
	}
	da() {
		var t;
		var e;
		return null !== (t = null !== (e = this._instance.config.tracing_headers) && void 0 !== e ? e : this._instance.config.addTracingHeaders) && void 0 !== t ? t : this._instance.config.__add_tracing_headers;
	}
	ha() {
		var t = this.da();
		return H(t) ? (H(this.ua) ? this.ua.splice(0, this.ua.length, ...t) : this.ua = [...t], t.length > 0 ? this.ua : void 0) : (H(this.ua) && this.ua.splice(0), this.ua = t || void 0, this.ua);
	}
	Ro() {
		var t;
		var e;
		null == (t = this.aa) || t.call(this), null == (e = this.la) || e.call(this), this.aa = void 0, this.la = void 0;
	}
	startIfEnabledOrStop() {
		this.ha() ? this.Ue(this.Co) : this.Ro();
	}
} };
var Cl = _({ surveys: class {
	get Se() {
		return this._instance.config;
	}
	constructor(t) {
		this.ca = void 0, this._surveyManager = null, this.va = !1, this.fa = [], this.pa = null, this.ga = null, this._instance = t, this._surveyEventReceiver = null;
	}
	initialize() {
		this.loadIfEnabled();
	}
	onRemoteConfig(t) {
		if (!this.Se.disable_surveys) {
			var e = t.surveys;
			if (Q(e)) return va.warn("Flags not loaded yet. Not loading surveys.");
			var i = H(e);
			this.ca = i ? e.length > 0 : e, va.info("flags response received, isSurveysEnabled: " + this.ca), this.loadIfEnabled();
		}
	}
	reset() {
		try {
			var t;
			null == (t = this._surveyEventReceiver) || t.reset(), localStorage.removeItem("lastSeenSurveyDate");
			for (var e = [], i = 0; i < localStorage.length; i++) {
				var r = localStorage.key(i);
				(null != r && r.startsWith(ca) || null != r && r.startsWith("inProgressSurvey_")) && e.push(r);
			}
			e.forEach(((t) => localStorage.removeItem(t)));
		} catch (t) {}
	}
	loadIfEnabled() {
		if (!this._surveyManager) if (this.va) va.info("Already initializing surveys, skipping...");
		else if (this.Se.disable_surveys) va.info(ul);
		else if (this.Se.cookieless_mode && this._instance.consent.isOptedOut()) va.info("Not loading surveys in cookieless mode without consent.");
		else {
			var t = null == h ? void 0 : h.__PosthogExtensions__;
			if (t) {
				if (!W(this.ca) || this.Se.advanced_enable_surveys) {
					var e = this.ca || this.Se.advanced_enable_surveys;
					this.va = !0;
					try {
						var i = t.generateSurveys;
						if (i) return void this.ma(i, e);
						var r = t.loadExternalDependency;
						if (!r) return void this.ya(_r);
						r(this._instance, "surveys", ((i) => {
							i || !t.generateSurveys ? this.ya("Could not load surveys script", i) : this.ma(t.generateSurveys, e);
						}));
					} catch (t) {
						throw this.ya("Error initializing surveys", t), t;
					} finally {
						this.va = !1;
					}
				}
			} else va.error("PostHog Extensions not found.");
		}
	}
	ma(t, e) {
		this._surveyManager = t(this._instance, e), this._surveyEventReceiver = new al(this._instance), va.info("Surveys loaded successfully"), this.ba({ isLoaded: !0 });
	}
	ya(t, e) {
		va.error(t, e), this.ba({
			isLoaded: !1,
			error: t
		});
	}
	onSurveysLoaded(t) {
		return this.fa.push(t), this._surveyManager && this.ba({ isLoaded: !0 }), () => {
			this.fa = this.fa.filter(((e) => e !== t));
		};
	}
	getSurveys(t, e) {
		if (void 0 === e && (e = !1), this.Se.disable_surveys) return va.info(ul), t([]);
		var i;
		var r = this._instance.get_property(Yi);
		if (r && !e) return t(r, { isLoaded: !0 }), void (this._a() && this.getSurveys((() => {}), !0));
		"undefined" != typeof Promise && this.pa ? this.pa.then(((e) => t(e.surveys, e.context))) : ("undefined" != typeof Promise && (this.pa = new Promise(((t) => {
			i = t;
		}))), this._instance._send_request({
			url: this._instance.requestRouter.endpointFor("api", "/api/surveys/?token=" + this.Se.token),
			method: "GET",
			timeout: this.Se.surveys_request_timeout_ms,
			callback: (e) => {
				var r;
				this.pa = null;
				var s = e.statusCode;
				if (200 !== s || !e.json) {
					var n = "Surveys API could not be loaded, status: " + s;
					va.error(n), this.ga = Date.now();
					var o = {
						isLoaded: !1,
						error: n
					};
					t([], o), i?.({
						surveys: [],
						context: o
					});
					return;
				}
				this.ga = null;
				var a;
				var l = e.json.surveys || [];
				var u = l.filter(((t) => function(t) {
					return !(!t.start_date || t.end_date);
				}(t) && (da(t) || function(t) {
					var e;
					return !(null == (e = t.conditions) || null == (e = e.actions) || null == (e = e.values) || !e.length);
				}(t))));
				u.length > 0 && (null == (a = this._surveyEventReceiver) || a.register(u)), null == (r = this._instance.persistence) || r.register({
					[Yi]: l,
					[Qi]: Date.now()
				});
				var h = { isLoaded: !0 };
				t(l, h), i?.({
					surveys: l,
					context: h
				});
			}
		}));
	}
	_a() {
		return this.wa() && !this.pa && !this.xa();
	}
	wa() {
		var t = this._instance.get_property(Qi);
		return X(t) && Date.now() - t > 3e5;
	}
	xa() {
		return X(this.ga) && 3e5 > Date.now() - this.ga;
	}
	markSurveyAsSeen(t, e) {
		var i;
		fa({
			id: t,
			current_iteration: null !== (i = null == e ? void 0 : e.iteration) && void 0 !== i ? i : null
		});
		try {
			localStorage.setItem("lastSeenSurveyDate", (/* @__PURE__ */ new Date()).toISOString());
		} catch (t) {}
	}
	ba(t) {
		for (var e of this.fa) try {
			if (!t.isLoaded) return e([], t);
			this.getSurveys(e);
		} catch (t) {
			va.error("Error in survey callback", t);
		}
	}
	getActiveMatchingSurveys(t, e) {
		if (void 0 === e && (e = !1), !Q(this._surveyManager)) return this._surveyManager.getActiveMatchingSurveys(t, e);
		va.warn("init was not called");
	}
	ka(t) {
		var e = null;
		return this.getSurveys(((i) => {
			var r;
			e = null !== (r = i.find(((e) => e.id === t))) && void 0 !== r ? r : null;
		})), e;
	}
	Sa(t) {
		if (Q(this._surveyManager)) return {
			eligible: !1,
			reason: ll
		};
		var e = "string" == typeof t ? this.ka(t) : t;
		return e ? this._surveyManager.checkSurveyEligibility(e) : {
			eligible: !1,
			reason: "Survey not found"
		};
	}
	canRenderSurvey(t) {
		if (Q(this._surveyManager)) return va.warn("init was not called"), {
			visible: !1,
			disabledReason: ll
		};
		var e = this.Sa(t);
		return {
			visible: e.eligible,
			disabledReason: e.reason
		};
	}
	canRenderSurveyAsync(t, e) {
		return Q(this._surveyManager) ? (va.warn("init was not called"), Promise.resolve({
			visible: !1,
			disabledReason: ll
		})) : new Promise(((i) => {
			this.getSurveys(((e) => {
				var r;
				var s = null !== (r = e.find(((e) => e.id === t))) && void 0 !== r ? r : null;
				if (s) {
					var n = this.Sa(s);
					i({
						visible: n.eligible,
						disabledReason: n.reason
					});
				} else i({
					visible: !1,
					disabledReason: "Survey not found"
				});
			}), e);
		}));
	}
	renderSurvey(t, e, i) {
		var s;
		if (Q(this._surveyManager)) va.warn("init was not called");
		else {
			var n = "string" == typeof t ? this.ka(t) : t;
			if (null != n && n.id) if (pa.includes(n.type)) {
				var o = null == r ? void 0 : r.querySelector(e);
				if (o) return null != (s = n.appearance) && s.surveyPopupDelaySeconds ? (va.info("Rendering survey " + n.id + " with delay of " + n.appearance.surveyPopupDelaySeconds + " seconds"), void setTimeout((() => {
					var t;
					var e;
					va.info("Rendering survey " + n.id + " with delay of " + (null == (t = n.appearance) ? void 0 : t.surveyPopupDelaySeconds) + " seconds"), null == (e = this._surveyManager) || e.renderSurvey(n, o, i), va.info("Survey " + n.id + " rendered");
				}), 1e3 * n.appearance.surveyPopupDelaySeconds)) : void this._surveyManager.renderSurvey(n, o, i);
				va.warn("Survey element not found");
			} else va.warn("Surveys of type " + n.type + " cannot be rendered in the app");
			else va.warn("Survey not found");
		}
	}
	displaySurvey(t, e) {
		var i;
		if (Q(this._surveyManager)) va.warn("init was not called");
		else {
			var r = this.ka(t);
			if (r) {
				var s = r;
				if (null != (i = r.appearance) && i.surveyPopupDelaySeconds && e.ignoreDelay && (s = _({}, r, { appearance: _({}, r.appearance, { surveyPopupDelaySeconds: 0 }) })), e.displayType !== Ln.Popover && e.initialResponses && va.warn("initialResponses is only supported for popover surveys. prefill will not be applied."), !1 === e.ignoreConditions) {
					var n = this.canRenderSurvey(r);
					if (!n.visible) return void va.warn("Survey is not eligible to be displayed: ", n.disabledReason);
				}
				e.displayType !== Ln.Inline ? this._surveyManager.handlePopoverSurvey(s, e) : this.renderSurvey(s, e.selector, e.properties);
			} else va.warn("Survey not found");
		}
	}
	cancelPendingSurvey(t) {
		Q(this._surveyManager) ? va.warn("init was not called") : this._surveyManager.cancelSurvey(t);
	}
	handlePageUnload() {
		var t;
		null == (t = this._surveyManager) || null == t.handlePageUnload || t.handlePageUnload();
	}
} }, kl);
var Ml = { toolbar: class {
	constructor(t) {
		this.instance = t;
	}
	Ca(t) {
		h.ph_toolbar_state = t;
	}
	Ia() {
		var t;
		return null !== (t = h.ph_toolbar_state) && void 0 !== t ? t : 0;
	}
	initialize() {
		return this.maybeLoadToolbar();
	}
	maybeLoadToolbar(e, i, s) {
		if (void 0 === e && (e = void 0), void 0 === i && (i = void 0), void 0 === s && (s = void 0), Ur(this.instance.config)) return !1;
		if (!t || !r) return !1;
		e = null != e ? e : t.location, s = null != s ? s : t.history;
		try {
			if (!i) {
				try {
					t.localStorage.setItem("test", "test"), t.localStorage.removeItem("test");
				} catch (t) {
					return !1;
				}
				i = null == t ? void 0 : t.localStorage;
			}
			var n;
			var o = hl || an(e.hash, "__posthog") || an(e.hash, "state");
			var a = o ? Cr((() => JSON.parse(atob(decodeURIComponent(o))))) || Cr((() => JSON.parse(decodeURIComponent(o)))) : null;
			return a && "ph_authorize" === a.action ? ((n = a).source = "url", n && Object.keys(n).length > 0 && (a.desiredHash ? e.hash = a.desiredHash : s ? s.replaceState(s.state, "", e.pathname + e.search) : e.hash = "")) : ((n = JSON.parse(i.getItem(dl) || "{}")).source = "localstorage", delete n.userIntent), !(!n.token || this.instance.config.token !== n.token || (this.loadToolbar(n), 0));
		} catch (t) {
			return !1;
		}
	}
	Ta(t) {
		var e = h.ph_load_toolbar || h.ph_load_editor;
		!Q(e) && q(e) ? e(t, this.instance) : vl.warn("No toolbar load function found");
	}
	loadToolbar(e) {
		var i = !(null == r || !r.getElementById(dr));
		if (!t || i) return !1;
		var s = "custom" === this.instance.requestRouter.region && this.instance.config.advanced_disable_toolbar_metrics;
		var n = _({ token: this.instance.config.token }, e, { apiURL: this.instance.requestRouter.endpointFor("ui") }, s ? { instrument: !1 } : {});
		if (t.localStorage.setItem(dl, JSON.stringify(_({}, n, { source: void 0 }))), 2 === this.Ia()) this.Ta(n);
		else if (0 === this.Ia()) {
			var o;
			this.Ca(1), null == (o = h.__PosthogExtensions__) || null == o.loadExternalDependency || o.loadExternalDependency(this.instance, "toolbar", ((t) => {
				if (t) return vl.error("[Toolbar] Failed to load", t), void this.Ca(0);
				this.Ca(2), this.Ta(n);
			})), Nr(t, "turbolinks:load", (() => {
				this.Ca(0), this.loadToolbar(n);
			}));
		}
		return !0;
	}
	Ma(t) {
		return this.loadToolbar(t);
	}
	maybeLoadEditor(t, e, i) {
		return void 0 === t && (t = void 0), void 0 === e && (e = void 0), void 0 === i && (i = void 0), this.maybeLoadToolbar(t, e, i);
	}
} };
var Al = _({ experiments: wl }, kl);
var Ul = _({}, kl, Tl, $l, Rl, Pl, Ol, Cl, Il, Ml, Al, { conversations: class {
	constructor(t) {
		this.Ea = void 0, this._conversationsManager = null, this.Ra = !1, this.Pa = null, this._instance = t;
	}
	initialize() {
		this.loadIfEnabled();
	}
	onRemoteConfig(t) {
		if (!this._instance.config.disable_conversations) {
			var e = t.conversations;
			Q(e) || (tt(e) ? this.Ea = e : (this.Ea = e.enabled, this.Pa = e), this.loadIfEnabled());
		}
	}
	reset() {
		var t;
		null == (t = this._conversationsManager) || t.reset(), this._conversationsManager = null, this.Ea = void 0, this.Pa = null;
	}
	loadIfEnabled() {
		if (!(this._conversationsManager || this.Ra || this._instance.config.disable_conversations || Ur(this._instance.config) || this._instance.config.cookieless_mode && this._instance.consent.isOptedOut())) {
			var t = null == h ? void 0 : h.__PosthogExtensions__;
			if (t && !W(this.Ea) && this.Ea) if (this.Pa && this.Pa.token) {
				this.Ra = !0;
				try {
					var e = t.initConversations;
					if (e) return this.Oa(e), void (this.Ra = !1);
					var i = t.loadExternalDependency;
					if (!i) return void this.Fa(_r);
					i(this._instance, "conversations", ((e) => {
						e || !t.initConversations ? this.Fa("Could not load conversations script", e) : this.Oa(t.initConversations), this.Ra = !1;
					}));
				} catch (t) {
					this.Fa("Error initializing conversations", t), this.Ra = !1;
				}
			} else El.error("Conversations enabled but missing token in remote config.");
		}
	}
	Oa(t) {
		if (this.Pa) try {
			this._conversationsManager = t(this.Pa, this._instance), El.info("Conversations loaded successfully");
		} catch (t) {
			this.Fa("Error completing conversations initialization", t);
		}
		else El.error("Cannot complete initialization: remote config is null");
	}
	Fa(t, e) {
		El.error(t, e), this._conversationsManager = null, this.Ra = !1;
	}
	show() {
		this._conversationsManager ? this._conversationsManager.show() : El.warn("Conversations not loaded yet.");
	}
	hide() {
		this._conversationsManager && this._conversationsManager.hide();
	}
	isAvailable() {
		return !0 === this.Ea && !Y(this._conversationsManager);
	}
	isVisible() {
		var t;
		var e;
		return null !== (t = null == (e = this._conversationsManager) ? void 0 : e.isVisible()) && void 0 !== t && t;
	}
	sendMessage(t, e, i) {
		var r = this;
		return p((function* () {
			return r._conversationsManager ? r._conversationsManager.sendMessage(t, e, i) : (El.warn(xl), null);
		}))();
	}
	getMessages(t, e) {
		var i = this;
		return p((function* () {
			return i._conversationsManager ? i._conversationsManager.getMessages(t, e) : (El.warn(xl), null);
		}))();
	}
	markAsRead(t) {
		var e = this;
		return p((function* () {
			return e._conversationsManager ? e._conversationsManager.markAsRead(t) : (El.warn(xl), null);
		}))();
	}
	getTickets(t) {
		var e = this;
		return p((function* () {
			return e._conversationsManager ? e._conversationsManager.getTickets(t) : (El.warn(xl), null);
		}))();
	}
	requestRestoreLink(t) {
		var e = this;
		return p((function* () {
			return e._conversationsManager ? e._conversationsManager.requestRestoreLink(t) : (El.warn(xl), null);
		}))();
	}
	restoreFromToken(t) {
		var e = this;
		return p((function* () {
			return e._conversationsManager ? e._conversationsManager.restoreFromToken(t) : (El.warn(xl), null);
		}))();
	}
	restoreFromUrlToken() {
		var t = this;
		return p((function* () {
			return t._conversationsManager ? t._conversationsManager.restoreFromUrlToken() : (El.warn(xl), null);
		}))();
	}
	getCurrentTicketId() {
		var t;
		var e;
		return null !== (t = null == (e = this._conversationsManager) ? void 0 : e.getCurrentTicketId()) && void 0 !== t ? t : null;
	}
	getWidgetSessionId() {
		var t;
		var e;
		return null !== (t = null == (e = this._conversationsManager) ? void 0 : e.getWidgetSessionId()) && void 0 !== t ? t : null;
	}
	gn() {
		var t;
		null == (t = this._conversationsManager) || t.setIdentity();
	}
	mn() {
		var t;
		null == (t = this._conversationsManager) || t.clearIdentity();
	}
} }, { logs: class {
	constructor(e) {
		var i;
		this.La = !1, this.Aa = !1, this.it = pi("[logs]"), this.Ar = [], this.$a = [], this.ws = 0, this.Na = () => {
			var t;
			var e;
			this.ws = 0, null == (t = this.Da) || t.onReconnect(), null == (e = this.qa) || e.onReconnect();
		}, this._instance = e, this._instance && null != (i = this._instance.config.logs) && i.captureConsoleLogs && (this.La = !0), t && Nr(t, "online", this.Na);
	}
	ja(t, e, i, r) {
		var s;
		var n = function(t, e) {
			var i;
			var r;
			var s;
			var n;
			var o;
			var a;
			var l;
			var u = null !== (i = null == t ? void 0 : t.flushIntervalMs) && void 0 !== i ? i : 3e3;
			var h = null !== (r = null == t ? void 0 : t.maxBufferSize) && void 0 !== r ? r : 100;
			var d = null != e && e.consoleCapture ? void 0 : null !== (s = null == t ? void 0 : t.maxLogsPerInterval) && void 0 !== s ? s : 1e3;
			var v = W(d) ? Math.max(h, 2048) : Math.max(h, d);
			var c = null == t ? void 0 : t.resourceAttributes;
			return {
				serviceName: null !== (n = null !== (o = null == c ? void 0 : c["service.name"]) && void 0 !== o ? o : null == t ? void 0 : t.serviceName) && void 0 !== n ? n : null == e ? void 0 : e.serviceNameDefault,
				serviceVersion: null !== (a = null == c ? void 0 : c["service.version"]) && void 0 !== a ? a : null == t ? void 0 : t.serviceVersion,
				environment: null !== (l = null == c ? void 0 : c["deployment.environment"]) && void 0 !== l ? l : null == t ? void 0 : t.environment,
				resourceAttributes: c,
				beforeSend: null == t ? void 0 : t.beforeSend,
				flushIntervalMs: u,
				maxBufferSize: h,
				maxQueueSize: v,
				maxBatchRecordsPerPost: 100,
				rateCapWindowMs: u,
				maxLogsPerInterval: d,
				backgroundFlushBudgetMs: 0,
				terminationFlushBudgetMs: 0
			};
		}(null == (s = this._instance) || null == (s = s.config) ? void 0 : s.logs, i);
		return [new Re(this.Ha(t, e), n, this.it, (() => this.Ba()), ((t) => t()), void 0, r), n];
	}
	Ua() {
		var t;
		var e = null == (t = this._instance) || null == (t = t.config) ? void 0 : t.logs;
		if (!this.Da || this.za !== e) {
			var i;
			null == (i = this.Da) || i.reset(), this.za = e;
			var r = this.ja((() => this.Ar), ((t) => {
				this.Ar = t;
			}));
			this.Da = r[0], this.Va = r[1];
		}
		return this.Da;
	}
	Wa() {
		var t;
		var e = null == (t = this._instance) || null == (t = t.config) ? void 0 : t.logs;
		if (!this.qa || this.Za !== e) {
			var i;
			null == (i = this.qa) || i.reset(), this.Za = e;
			var r = this.ja((() => this.$a), ((t) => {
				this.$a = t;
			}), {
				serviceNameDefault: "posthog-browser-logs",
				consoleCapture: !0
			}, Sl);
			this.qa = r[0], this.Ga = r[1];
		}
		return this.qa;
	}
	initialize() {
		this.loadIfEnabled();
	}
	onRemoteConfig(t) {
		var e;
		var i = null == (e = t.logs) ? void 0 : e.captureConsoleLogs;
		!Q(i) && i && (this.La = !0, this.loadIfEnabled());
	}
	reset() {
		var t;
		var e;
		this.Ar = [], null == (t = this.Da) || t.reset(), this.$a = [], null == (e = this.qa) || e.reset(), this.ws = 0;
	}
	captureLog(t) {
		this.Ua().captureLog(t);
	}
	le(t) {
		this.Wa().captureLog(t);
	}
	get logger() {
		return this.Qa || (this.Qa = {
			trace: (t, e) => this.captureLog({
				body: t,
				level: "trace",
				attributes: e
			}),
			debug: (t, e) => this.captureLog({
				body: t,
				level: "debug",
				attributes: e
			}),
			info: (t, e) => this.captureLog({
				body: t,
				level: "info",
				attributes: e
			}),
			warn: (t, e) => this.captureLog({
				body: t,
				level: "warn",
				attributes: e
			}),
			error: (t, e) => this.captureLog({
				body: t,
				level: "error",
				attributes: e
			}),
			fatal: (t, e) => this.captureLog({
				body: t,
				level: "fatal",
				attributes: e
			})
		}), this.Qa;
	}
	flushLogs(t) {
		t ? this.Ja(t) : (this.Da && this.Da.flush().catch(((t) => this.it.error("PostHog logs flush failed:", t))), this.qa && this.qa.flush().catch(((t) => this.it.error("PostHog logs flush failed:", t))));
	}
	loadIfEnabled() {
		if (this.La && !this.Aa) {
			var t = null == h ? void 0 : h.__PosthogExtensions__;
			if (t) {
				var e = t.loadExternalDependency;
				e ? e(this._instance, "logs", ((e) => {
					var i;
					e || null == (i = t.logs) || !i.initializeLogs ? this.it.error("Could not load logs script", e) : (t.logs.initializeLogs(this._instance), this.Aa = !0);
				})) : this.it.error(_r);
			} else this.it.error("PostHog Extensions not found.");
		}
	}
	Ha(t, e) {
		var i = this._instance;
		return {
			get isDisabled() {
				return !1;
			},
			get optedOut() {
				return !i.is_capturing();
			},
			getPersistedProperty: (e) => e === E.LogsQueue ? t() : void 0,
			setPersistedProperty(t, i) {
				var r;
				t === E.LogsQueue && e(null !== (r = i) && void 0 !== r ? r : []);
			},
			At: (t) => this.At(t),
			getLibraryId: () => c.LIB_NAME,
			getLibraryVersion: () => c.LIB_VERSION
		};
	}
	At(t) {
		return new Promise(((e) => {
			if (ln(this.ws, 3)) e({
				kind: "fatal",
				error: /* @__PURE__ */ new Error("logs endpoint is unreachable, dropping batch")
			});
			else {
				var i = !1;
				var r = (t) => {
					i || (i = !0, clearTimeout(s), e(t));
				};
				var s = setTimeout((() => r({
					kind: "retry-later",
					error: /* @__PURE__ */ new Error("logs request timed out")
				})), 9e4);
				this._instance._send_request({
					method: "POST",
					url: this.Ka(),
					data: t,
					compression: "best-available",
					batchKey: "logs",
					fireCallbackOnDrop: !0,
					callback: (t) => {
						var e = t.statusCode;
						if (this.Ya(e), e >= 200 && 300 > e) r({ kind: "ok" });
						else if (413 === e) r({ kind: "too-large" });
						else if (0 !== e && 429 !== e && 500 > e) r({
							kind: "fatal",
							error: /* @__PURE__ */ new Error("logs request failed with status " + e)
						});
						else {
							var i;
							r({
								kind: "retry-later",
								error: null !== (i = t.error) && void 0 !== i ? i : /* @__PURE__ */ new Error("logs request failed with status " + e)
							});
						}
					}
				});
			}
		}));
	}
	Ya(t) {
		(0 !== t || this._instance.__loaded) && (this.ws = un(t, this.ws, 3, (() => this.it.warn("Log requests are failing before receiving an HTTP response; this can happen due to network issues, CORS, browser blocking, or ad blockers. Stopped sending logs; will try again when connectivity changes."))));
	}
	Ja(t) {
		this.Ar.length > 0 && this.Xa(t, this.Ar, this.Va, c.LIB_NAME, ((t) => {
			this.Ar = t;
		})), this.$a.length > 0 && this.Xa(t, this.$a, this.Ga, Sl, ((t) => {
			this.$a = t;
		}));
	}
	Xa(t, e, i, r, s) {
		if (0 !== e.length) {
			var n = e.map(((t) => t.record));
			s([]);
			var o = $e(n, Te(i, c.LIB_NAME, c.LIB_VERSION), r, c.LIB_VERSION);
			this._instance._send_request({
				method: "POST",
				url: this.Ka(),
				data: o,
				compression: "best-available",
				batchKey: "logs",
				transport: t
			});
		}
	}
	Ka() {
		return this._instance.requestRouter.endpointFor("api", "/i/v1/logs") + "?token=" + encodeURIComponent(this._instance.config.token);
	}
	Ba() {
		var t;
		var e = {};
		if (e.distinctId = this._instance.get_distinct_id(), this._instance.sessionManager) {
			var i = this._instance.sessionManager.checkAndGetSessionAndWindowId(!0);
			var r = i.windowId;
			var s = i.sessionStartTimestamp;
			var n = i.lastActivityTimestamp;
			e.sessionId = i.sessionId, e.windowId = r, Q(s) || (e.sessionStartTimestamp = s), Q(n) || (e.lastActivityTimestamp = n);
		}
		if (null != h && null != (t = h.location) && t.href && (e.currentUrl = this._instance.config.disable_capture_url_hashes ? me(h.location.href) : h.location.href), this._instance.featureFlags) {
			var o = this._instance.featureFlags.getFlags();
			o && o.length > 0 && (e.activeFeatureFlags = o);
		}
		return e;
	}
} }, { metrics: class {
	constructor(t) {
		this.it = pi("[metrics]"), this._instance = t;
	}
	initialize() {}
	Ua() {
		var t;
		var e;
		var i;
		var r;
		var s;
		var n;
		var o;
		var a;
		var l;
		var u = null == (t = this._instance) || null == (t = t.config) ? void 0 : t.metrics;
		return this.Da && this.za === u || (null == (e = this.Da) || e.reset(), this.za = u, this.Da = new Ce(this.Ha(), {
			serviceName: null !== (r = null == (l = null == (i = u) ? void 0 : i.resourceAttributes) ? void 0 : l["service.name"]) && void 0 !== r ? r : null == i ? void 0 : i.serviceName,
			serviceVersion: null !== (s = null == l ? void 0 : l["service.version"]) && void 0 !== s ? s : null == i ? void 0 : i.serviceVersion,
			environment: null !== (n = null == l ? void 0 : l["deployment.environment"]) && void 0 !== n ? n : null == i ? void 0 : i.environment,
			resourceAttributes: l,
			beforeSend: null == i ? void 0 : i.beforeSend,
			flushIntervalMs: null !== (o = null == i ? void 0 : i.flushIntervalMs) && void 0 !== o ? o : 1e4,
			maxSeriesPerFlush: null !== (a = null == i ? void 0 : i.maxSeriesPerFlush) && void 0 !== a ? a : 1e3
		}, this.it)), this.Da;
	}
	count(t, e, i) {
		void 0 === e && (e = 1), this.Ua().count(t, e, i);
	}
	gauge(t, e, i) {
		this.Ua().gauge(t, e, i);
	}
	histogram(t, e, i) {
		this.Ua().histogram(t, e, i);
	}
	flush(t) {
		if (!this.Da) return Promise.resolve();
		if (t) {
			var e = this.Da.drainWindow();
			return e && this.Kt(e, t), Promise.resolve();
		}
		return this.Da.flush().catch(((t) => this.it.error("PostHog metrics flush failed:", t)));
	}
	reset() {
		var t;
		null == (t = this.Da) || t.reset();
	}
	Ha() {
		var t = this._instance;
		var e = this;
		return {
			get isDisabled() {
				return !1;
			},
			get optedOut() {
				return !t.is_capturing();
			},
			Kt: (t) => e.Kt(t),
			getLibraryId: () => c.LIB_NAME,
			getLibraryVersion: () => c.LIB_VERSION
		};
	}
	Kt(t, e) {
		return new Promise(((i) => {
			var r = !1;
			var s = (t) => {
				r || (r = !0, clearTimeout(n), i(t));
			};
			var n = setTimeout((() => s({
				kind: "retry-later",
				error: /* @__PURE__ */ new Error("metrics request timed out")
			})), 9e4);
			this._instance._send_request(_({
				method: "POST",
				url: this.tl(),
				data: t,
				compression: "best-available",
				batchKey: "metrics"
			}, e && { transport: e }, {
				fireCallbackOnDrop: !0,
				callback(t) {
					var e = t.statusCode;
					if (e >= 200 && 300 > e) s({ kind: "ok" });
					else if (413 === e) s({ kind: "too-large" });
					else if (0 !== e && 429 !== e && 500 > e) s({
						kind: "fatal",
						error: /* @__PURE__ */ new Error("metrics request failed with status " + e)
					});
					else {
						var i;
						s({
							kind: "retry-later",
							error: null !== (i = t.error) && void 0 !== i ? i : /* @__PURE__ */ new Error("metrics request failed with status " + e)
						});
					}
				}
			}));
		}));
	}
	tl() {
		return this._instance.requestRouter.endpointFor("api", "/i/v1/metrics") + "?token=" + encodeURIComponent(this._instance.config.token);
	}
} });
Ma.__defaultExtensionClasses = _({}, Ul);
var Ll = function() {
	c.SDK_DIST_CHANNEL = "npm";
	var e = ya[$a] = new Ma();
	return function() {
		function e() {
			e.done || (e.done = !0, Ra = !1, Pr(ya, (function(t) {
				t._dom_loaded();
			})));
		}
		null != r && r.addEventListener ? "complete" === r.readyState ? e() : Nr(r, "DOMContentLoaded", e, { capture: !1 }) : t && fi.error("Browser doesn't support `document.addEventListener` so PostHog couldn't be initialized");
	}(), e;
}();
export { Ll as default, Ll as posthog };
