# R17-F19 bounded ComfyUI workflow preview

Select a ComfyUI **API prompt** JSON file or a PNG with the ComfyUI prompt text
metadata on the console. The browser prepares a file preview request; posting
it requires the existing scoped auth. The server extracts the graph from
class_type and inputs links. The source may alternatively be supplied as
source_payload, not alongside a caller node list. Ordinary UI workflow JSON,
A1111 and Civitai source parsing are not implemented here; legacy pre-normalized
node-array previews remain supported. The parser limits JSON size, depth,
nodes, link slots, and PNG chunk count; checks CRC, duplicate prompt metadata,
bounded compressed text, JSON duplicate keys, and DAG integrity. It never
decodes image pixels, installs nodes, resolves URLs, imports Python modules
or executes a workflow. Known built-in names are a small static review list,
not an authoritative installed-node inventory. Unknown classes stay unresolved.

Only digests and review metadata are persisted, not the source file or raw
model/prompt inputs. A digest is not proof of executable safety. Disclosure
progress may advance a single stage at a time or archive; skip, regression and
reopen are denied. Replay does not invoke the optional callback, whose only
accepted reply is an exact digest echo. No native import or measured browser
LCP is asserted. Local synthetic API JSON/PNG fixtures test actual HTTP parser
entry, malformed links, duplicate keys, CRC corruption, decompression bounds
and stage skips. Real model resolution, more formats, installed-node policies,
browser UX/LCP and production workflow execution remain open.
