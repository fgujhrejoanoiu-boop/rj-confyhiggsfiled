"""Opt-in internal PDF/A-2b candidate renderer with pinned font and no I/O."""

from __future__ import annotations

import hashlib
import html
import io
import re

from core.r17_platform.resilience import canonical_json

FONT_URL = "r17-font:body"
MAX_TEXT = 32768
MAX_PDF = 8 * 1024 * 1024


class PinnedPDFA2bRenderer:
    """Trusted operator supplies exact font bytes/hash and pinned engine.

    Produces an archival-profile candidate, not an independent conformance
    attestation. No permitted network or filesystem fetch from document text.
    Native renderer needs a separate resource-isolated worker for untrusted use.
    """

    def __init__(self, *, font_bytes: bytes, font_sha256: str, engine_version: str):
        import weasyprint
        from fontTools.ttLib import TTFont

        if (
            not 0 < len(font_bytes) <= 4 * 1024 * 1024
            or hashlib.sha256(font_bytes).hexdigest() != font_sha256
        ):
            raise ValueError("Configured renderer font digest mismatch")
        if weasyprint.__version__ != engine_version:
            raise ValueError("Configured renderer engine version mismatch")
        with TTFont(io.BytesIO(font_bytes)) as font:
            self._cmap = frozenset(font.getBestCmap())
        self._font = font_bytes
        self.font_sha256 = font_sha256
        self.engine_version = engine_version

    def render(self, *, title: str, sections: list[str], brand_color: str) -> bytes:
        from pypdf import PdfReader
        from weasyprint import HTML, CSS
        from weasyprint.text.fonts import FontConfiguration
        from weasyprint.urls import (
            URLFetcher,
            URLFetcherResponse,
            FatalURLFetchingError,
        )

        if not re.fullmatch(r"#[0-9a-fA-F]{6}", brand_color):
            raise ValueError("Invalid brand color")
        if (
            not isinstance(title, str)
            or not 1 <= len(title) <= 256
            or not isinstance(sections, list)
            or not 1 <= len(sections) <= 64
            or not all(isinstance(s, str) and 1 <= len(s) <= 4096 for s in sections)
        ):
            raise ValueError("Invalid report text")
        text = title + "".join(sections)
        if len(text) > MAX_TEXT or any(
            ord(c) not in self._cmap and c not in "\n\t\r" for c in text
        ):
            raise ValueError("Report exceeds text budget or configured font coverage")

        font_bytes = self._font

        class PinnedFontFetcher(URLFetcher):
            def fetch(self, url, headers=None):
                if url != FONT_URL:
                    raise FatalURLFetchingError("External document resources denied")
                return URLFetcherResponse(
                    url, body=font_bytes, headers={"Content-Type": "font/ttf"}
                )

        fetch = PinnedFontFetcher()
        source = (
            "<!doctype html><html lang='en'><head><meta charset='utf-8'><title>"
            + html.escape(title)
            + "</title></head><body><h1>"
            + html.escape(title)
            + "</h1>"
            + "".join("<p>" + html.escape(section) + "</p>" for section in sections)
            + "</body></html>"
        )
        css = f"""
        @font-face {{ font-family: R17Pinned; src: url('{FONT_URL}'); }}
        @page {{ size:A4; margin:20mm; }}
        * {{ font-family:R17Pinned; font-weight:normal; font-style:normal; }}
        body {{ font-size:11pt; line-height:1.5; color:#171717; overflow-wrap:anywhere; }}
        h1 {{ color:{brand_color}; font-size:22pt; border-bottom:2pt solid {brand_color}; }}
        p {{ white-space:pre-wrap; margin-bottom:10pt; }}
        """
        config = FontConfiguration()
        identifier = hashlib.sha256(
            canonical_json(
                [
                    title,
                    sections,
                    brand_color.lower(),
                    self.font_sha256,
                    self.engine_version,
                ]
            ).encode()
        ).digest()
        pdf = HTML(string=source, url_fetcher=fetch).write_pdf(
            stylesheets=[CSS(string=css, url_fetcher=fetch, font_config=config)],
            font_config=config,
            pdf_variant="pdf/a-2b",
            pdf_identifier=identifier,
        )
        if not pdf.startswith(b"%PDF-") or len(pdf) > MAX_PDF:
            raise ValueError("Invalid or oversized rendered PDF")
        reader = PdfReader(io.BytesIO(pdf), strict=True)
        for page in reader.pages:
            fonts = page["/Resources"].get("/Font", {})
            if not fonts:
                raise ValueError("No embedded report font")
            for ref in fonts.values():
                font = ref.get_object()
                if (
                    not str(font["/BaseFont"]).endswith("+R17Pinned")
                    or "/ToUnicode" not in font
                ):
                    raise ValueError("Unexpected renderer font fallback")
                descriptor = font["/DescendantFonts"][0].get_object()["/FontDescriptor"]
                if "/FontFile2" not in descriptor and "/FontFile3" not in descriptor:
                    raise ValueError("Missing embedded font program")
        return pdf
