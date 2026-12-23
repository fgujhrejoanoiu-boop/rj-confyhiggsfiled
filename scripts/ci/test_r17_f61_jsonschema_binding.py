"""Optional independent JSON Schema conformance check; requires jsonschema."""

from jsonschema import Draft202012Validator
from core.parametric_form_generator.approved_binding import ApprovedForms, Scope


def test_independent_schema():
    scope = Scope("tenant", "workspace", "artist", "workflow", 1)
    entry = {
        "tenant": "tenant",
        "workspace": "workspace",
        "workflow": "workflow",
        "revision": 1,
        "title": "Artist form",
        "fields": [
            {"name": "prompt", "field_type": "string"},
            {
                "name": "style",
                "field_type": "enum",
                "enum_values": ["studio", "natural"],
            },
        ],
        "bindings": {"prompt": ["n", "text"], "style": ["n", "style"]},
        "graph": {"n": {"inputs": {"text": "seed", "style": "studio"}}},
    }
    forms = ApprovedForms(
        secret=b"a" * 32, policy=lambda *_: True, catalog=lambda _: entry
    )
    public = forms.publish(scope)
    Draft202012Validator.check_schema(public["schema"])
    validator = Draft202012Validator(public["schema"])
    assert validator.is_valid({"prompt": "red car", "style": "studio"})
    assert not validator.is_valid({"prompt": "red car", "style": "bad"})
    assert not validator.is_valid({"prompt": True, "style": "studio"})
    assert not validator.is_valid({"prompt": "red car", "style": "studio", "extra": 1})
