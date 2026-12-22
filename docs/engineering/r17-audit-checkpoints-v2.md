# R17 audit checkpoint v2

New creates, updates and soft deletes calculate an explicit version-2 chained
SHA-256 checksum over the feature, tenant, resource, request identity, sequence,
event type, record creation and checkpoint times, and checkpoint detail. The
detail binds the action, actor, status, deletion time and canonical payload
digest. It does not retain historical plaintext payloads. No schema change is
required; the detail is stored in the existing JSON column.

Verification reads the record and checkpoints in a single SQL statement, checks
the contiguous sequence, record version, linked checksums, head, and current
state. It recomputes every v2 checkpoint and rejects a v2-to-v1 downgrade.
It can verify a legacy chain's link structure and most recent live state,
including a deleted record's final delete checksum, but cannot reconstruct its
older state or actor history. Legacy hashes are not rewritten. A later write
extends the legacy prefix with v2. The response identifies v2 and legacy counts
and explicitly does not attest to historical plaintext payloads.

Unkeyed SHA-256 is corruption evidence, not proof against an actor able to rewrite
both database rows and all checksums. Independent signed archival or external
anchors, retention, and privileged-write controls remain required. This is not
a database RLS implementation, a production migration, or a release approval.
