import "./rolldown-runtime-BRpiWFbD.js";
import { t as assert } from "./assert-DvgcKY-c.js";
// src/platform/serverFacts/pendingServerFact.ts
/**
* Interim bridge for a server fact the API does not emit yet. It expires with
* the ticket: CI fails once the backend ticket closes, until the shipped field
* is rendered and the wrapper deleted. See ADR-API-SERVER-FACTS-0042.
*
* `Field` is inferred from the gate it fills; without one it widens to
* `string`, which no gate accepts.
*/
function pendingServerFact(_ticket, value) {
	return value;
}
// src/platform/auth/currentUserAccess.ts
var providedUseCurrentUser;
/** Called by `useCurrentUser` when it loads. */
function provideCurrentUser(useUser) {
	providedUseCurrentUser = useUser;
}
/** `useCurrentUser` for the modules `authStore` depends on, which cannot import it back. */
function useCurrentUserAccess() {
	assert(providedUseCurrentUser, "useCurrentUser has not provided itself");
	return providedUseCurrentUser();
}
export { useCurrentUserAccess as n, pendingServerFact as r, provideCurrentUser as t };
