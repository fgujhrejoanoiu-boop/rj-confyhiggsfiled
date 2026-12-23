import copy
import json
import pytest

from core.parametric_form_generator.approved_binding import ApprovedForms, Scope

SCOPE = Scope("tenant", "workspace", "publisher", "workflow", 1)
ENTRY = {
    "tenant": "tenant",
    "workspace": "workspace",
    "workflow": "workflow",
    "revision": 1,
    "title": "Artist form",
    "fields": [
        {"name": "prompt", "field_type": "string"},
        {"name": "steps", "field_type": "integer", "default_value": 20},
        {
            "name": "style",
            "field_type": "enum",
            "required": False,
            "enum_values": ["studio", "natural"],
        },
    ],
    "bindings": {
        "prompt": ["private-node", "text"],
        "steps": ["sampler", "steps"],
        "style": ["sampler", "style"],
    },
    "graph": {
        "private-node": {"inputs": {"text": "seed", "private": "internal-asset"}},
        "sampler": {
            "inputs": {"steps": 10, "style": "studio", "link": ["private-node", 0]}
        },
    },
}


def setup():
    entry = copy.deepcopy(ENTRY)
    permissions = {"publisher": {"publish", "view", "bind"}, "artist": {"view", "bind"}}

    def policy(scope, action):
        return (
            scope.tenant == "tenant"
            and scope.workspace == "workspace"
            and action in permissions.get(scope.actor, set())
        )

    forms = ApprovedForms(secret=b"x" * 32, policy=policy, catalog=lambda _: entry)
    return forms, entry, permissions


def test_publish_view_and_private_binding():
    forms, entry, permissions = setup()
    public = forms.publish(SCOPE)
    serialized = json.dumps(public)
    assert (
        "private-node" not in serialized
        and "internal-asset" not in serialized
        and "bindings" not in public
    )
    artist = Scope("tenant", "workspace", "artist", "workflow", 1)
    assert forms.view(artist, public["publication"]) == public
    with pytest.raises(PermissionError):
        forms.publish(artist)
    bound = forms.bind_for_server(
        artist,
        public["publication"],
        {"prompt": "red car", "steps": 20, "style": "natural"},
    )
    assert bound["private-node"]["inputs"] == {
        "text": "red car",
        "private": "internal-asset",
    }
    assert bound["sampler"]["inputs"] == {
        "steps": 20,
        "style": "natural",
        "link": ["private-node", 0],
    }
    assert entry == ENTRY
    for invalid in (
        {},
        {"prompt": "missing steps"},
        {"prompt": True},
        {"prompt": "x", "steps": 1.0},
        {"prompt": "x", "steps": True},
        {"prompt": "x", "steps": 2**54},
        {"prompt": "x", "steps": 20, "style": "unknown"},
        {"prompt": "x", "steps": 20, "hidden": 1},
    ):
        with pytest.raises(ValueError):
            forms.bind_for_server(artist, public["publication"], invalid)
    with pytest.raises(PermissionError):
        forms.view(
            Scope("other", "workspace", "artist", "workflow", 1), public["publication"]
        )
    with pytest.raises(PermissionError):
        forms.view(artist, "0" * 64)
    permissions["artist"].remove("bind")
    with pytest.raises(PermissionError):
        forms.bind_for_server(artist, public["publication"], {"prompt": "x"})


def test_approval_is_bound_to_exact_catalog():
    forms, entry, _ = setup()
    token = forms.publish(SCOPE)["publication"]
    entry["graph"]["private-node"]["inputs"]["private"] = "changed"
    with pytest.raises(PermissionError):
        forms.view(SCOPE, token)
    entry["bindings"]["prompt"] = ["sampler", "link"]
    with pytest.raises(ValueError):
        forms.publish(SCOPE)
    entry["bindings"]["prompt"] = ["private-node", "text"]
    entry["workspace"] = "other"
    with pytest.raises(PermissionError):
        forms.publish(SCOPE)
