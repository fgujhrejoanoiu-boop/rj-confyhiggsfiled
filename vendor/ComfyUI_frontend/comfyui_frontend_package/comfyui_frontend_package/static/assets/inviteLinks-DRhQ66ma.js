import "./rolldown-runtime-BRpiWFbD.js";
import { n as writeClipboardText } from "./useCopyToClipboard-ti-NZhzH.js";
import { m as PRESERVED_QUERY_NAMESPACES } from "./teamWorkspaceStore-CSah9ulw.js";
import { i as reportError } from "./reportError-CUQVjaiG.js";
// src/platform/workspace/utils/inviteLinks.ts
/**
* Helpers for the shareable per-invite links (DES-1010).
*
* The app accepts workspace invites via the `?invite=TOKEN` query param
* (see useInviteUrlLoader), which is the same URL shape the invite emails
* link to. Links are email-bound on the backend: only the invited address
* can accept, so sharing a link over any channel is safe.
*/
/** Builds the user-facing invite URL for a pending invite's token. */
function buildInviteLink(token) {
	const url = new URL(window.location.origin);
	url.searchParams.set(PRESERVED_QUERY_NAMESPACES.INVITE, token);
	return url.toString();
}
/** Formats invite links for a bulk copy: one `email<TAB>url` pair per line. */
function formatInviteLinksForCopy(rows) {
	if (rows.length === 1) return rows[0].url;
	return rows.map(({ email, url }) => `${email}\t${url}`).join("\n");
}
/** Copies text without user feedback and reports invite-copy failures. */
async function copyTextSilently(text) {
	const copied = await writeClipboardText(text);
	if (!copied) reportError(/* @__PURE__ */ new Error("Clipboard copy reported failure"), {
		errorType: "error_copying_invite_link",
		surface: "workspace"
	});
	return copied;
}
export { copyTextSilently as n, formatInviteLinksForCopy as r, buildInviteLink as t };
