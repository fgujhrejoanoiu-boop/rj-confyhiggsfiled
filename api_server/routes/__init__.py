"""Shared route helpers and zero-collision dynamic auto-loader for isolated R17 feature modules."""

from __future__ import annotations

import importlib
import pathlib

from aiohttp import web

from api_server.routes.r17_common import register_feature_crud_routes


def register_available_r17_feature_routes(
    app: web.Application, *, db_path: str | pathlib.Path
) -> list[str]:
    """Auto-discover and mount any installed isolated r17_fXX_routes modules."""
    discovered = []
    mounted: list[str] = []
    routes_dir = pathlib.Path(__file__).resolve().parent
    for route_file in sorted(routes_dir.glob("r17_f[0-9][0-9]_routes.py")):
        mod_name = f"api_server.routes.{route_file.stem}"
        feature_num = route_file.stem.split("_")[1]  # e.g. f01
        mod = importlib.import_module(mod_name)
        names = (
            f"build_{feature_num}_runtime",
            f"register_r17_{feature_num}_routes",
        )
        builder, registrar = (getattr(mod, name, None) for name in names)
        if not callable(builder) or not callable(registrar):
            raise RuntimeError(
                f"R17 {feature_num.upper()} route module must export callable "
                f"{names[0]} and {names[1]}."
            )
        discovered.append((feature_num, builder, registrar))

    for feature_num, builder, registrar in discovered:
        registrar(app, builder(db_path=db_path))
        mounted.append(feature_num.upper())
    return mounted


__all__ = [
    "register_available_r17_feature_routes",
    "register_feature_crud_routes",
]
