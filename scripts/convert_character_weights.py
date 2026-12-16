"""Package local IResNet, IP-Adapter FaceID or LoRA tensor dictionaries as safetensors."""
import argparse
from pathlib import Path

import safetensors.torch
import torch


def convert(source: Path, output: Path) -> None:
    if output.suffix != ".safetensors":
        raise ValueError("Choose a .safetensors destination")
    weights = torch.load(source, map_location="cpu", weights_only=True)
    weights = weights.get("state_dict", weights)
    if "image_proj" in weights and "ip_adapter" in weights:
        weights = {f"{group}.{name}": value for group in ("image_proj", "ip_adapter")
                   for name, value in weights[group].items()}
    if not weights or not all(isinstance(value, torch.Tensor) for value in weights.values()):
        raise ValueError("Expected a tensor state dictionary")
    if all(name.startswith("module.") for name in weights):
        weights = {name.removeprefix("module."): value for name, value in weights.items()}
    data = safetensors.torch.save({name: tensor.contiguous() for name, tensor in weights.items()})
    with output.open("xb") as file:
        file.write(data)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    convert(args.source, args.output)
