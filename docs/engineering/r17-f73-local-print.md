# F73 optional CPU print path
A trusted worker validates the tenant/asset/source digest and selected CMYK ICC
profile digest through its policy callback before and after rendering. Input
is bounded opaque RGB PNG interpreted as sRGB; embedded source ICC is rejected
rather than silently misinterpreted. Bicubic sampling uses consistent global
coordinates on overlapping tiles, then cosine pixel feathering; maximum overlap
RGB delta is measured, not fabricated. LittleCMS converts the resulting RGB to
the actual supplied CMYK output profile. The lossless TIFF embeds that profile and
300 DPI metadata. The returned hashes identify the actual bytes, not a signed
press approval. Limits: 12 MP, max 8192 px on either axis. The current API is
still a plan; SUPIR/ESRGAN, neural denoise/latent blending, real asset authority,
proof signing and printer-specific color validation remain open.

To reproduce the optional local tests, install Pillow and NumPy and choose an
actual local CMYK output ICC file:
`R17_F73_TEST_CMYK_PROFILE=/path/to/cmyk.icc PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_f73_local_print.py`.
The observed fixture is Ghostscript's local default CMYK ICC, not ISOcoated,
GRACoL or SWOP certification.
