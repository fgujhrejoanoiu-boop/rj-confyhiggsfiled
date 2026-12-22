"""Generate a reproducible PDF/A-2b candidate for independent veraPDF checks."""

from pathlib import Path
import os
import sys

from core.pdf_export.pdfa_renderer import PinnedPDFA2bRenderer


def main():
    font = Path(os.environ["R17_F24_FONT_PATH"]).read_bytes()
    renderer = PinnedPDFA2bRenderer(
        font_bytes=font,
        font_sha256=os.environ["R17_F24_FONT_SHA256"],
        engine_version="70.0",
    )
    result = renderer.render(
        title="Fixture report",
        sections=(
            [f"Section {i}: " + "word " * 300 for i in range(12)]
            if len(sys.argv) > 2 and sys.argv[2] == "multipage"
            else ["Plain text <img src='https://example.invalid/'>", "Café résumé: 42"]
        ),
        brand_color="#123456",
    )
    Path(sys.argv[1]).write_bytes(result)


if __name__ == "__main__":
    main()
