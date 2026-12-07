import "./rolldown-runtime-BRpiWFbD.js";
import "./currentUserAccess-C16fB32U.js";
import "./cloudWebSessionStore-CEd_r6v0.js";
// src/platform/auth/session/useSessionCookie.ts
/** The Cloud session cookie, served by the shared web session. */
var useSessionCookie = () => {
	const ensureSessionCookie = async () => {};
	const createSession = async () => {};
	/** After an interactive sign-in: whether ingest refused its session for SSO. */
	const sessionRequiresSso = async () => {
		return false;
	};
	const createSessionOrThrow = async () => {};
	return {
		createSession,
		createSessionOrThrow,
		sessionRequiresSso,
		ensureSessionCookie
	};
};
export { useSessionCookie as t };
