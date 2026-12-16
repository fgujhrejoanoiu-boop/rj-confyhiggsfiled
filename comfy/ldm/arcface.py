"""ArcFace IResNet inference for aligned, RGB face crops."""
import torch
from torch import nn
from torch.nn import functional as F

import comfy.ops


class IBasicBlock(nn.Module):
    def __init__(self, channels, width, stride, operations):
        super().__init__()
        self.bn1 = operations.BatchNorm2d(channels, eps=1e-5)
        self.conv1 = operations.Conv2d(channels, width, 3, 1, 1, bias=False)
        self.bn2 = operations.BatchNorm2d(width, eps=1e-5)
        self.prelu = nn.PReLU(width)
        self.conv2 = operations.Conv2d(width, width, 3, stride, 1, bias=False)
        self.bn3 = operations.BatchNorm2d(width, eps=1e-5)
        self.downsample = nn.Sequential(
            operations.Conv2d(channels, width, 1, stride, bias=False),
            operations.BatchNorm2d(width, eps=1e-5),
        ) if stride != 1 else nn.Identity()

    def forward(self, x):
        y = self.prelu(self.bn2(self.conv1(self.bn1(x))))
        return self.bn3(self.conv2(y)) + self.downsample(x)


class ArcFace(nn.Module):
    layer1: nn.Sequential
    layer2: nn.Sequential
    layer3: nn.Sequential
    layer4: nn.Sequential

    def __init__(self, layers, operations):
        super().__init__()
        self.conv1 = operations.Conv2d(3, 64, 3, 1, 1, bias=False)
        self.bn1 = operations.BatchNorm2d(64, eps=1e-5)
        self.prelu = nn.PReLU(64)
        channels = 64
        for stage, (width, depth) in enumerate(zip((64, 128, 256, 512), layers), 1):
            blocks = [IBasicBlock(channels, width, 2, operations)]
            blocks.extend(IBasicBlock(width, width, 1, operations) for _ in range(depth - 1))
            setattr(self, f"layer{stage}", nn.Sequential(*blocks))
            channels = width
        self.bn2 = operations.BatchNorm2d(512, eps=1e-5)
        self.fc = operations.Linear(512 * 7 * 7, 512)
        self.features = nn.BatchNorm1d(512, eps=1e-5)

    def forward(self, x):
        x = self.prelu(self.bn1(self.conv1(x)))
        x = self.layer4(self.layer3(self.layer2(self.layer1(x))))
        return self.features(self.fc(self.bn2(x).flatten(1)))

    @classmethod
    def from_weights(cls, weights):
        layers = [sum(k.startswith(f"layer{i}.") and k.endswith(".conv1.weight") for k in weights)
                  for i in range(1, 5)]
        if not all(layers):
            raise ValueError("Expected ArcFace IResNet weights")
        with torch.device("meta"):
            model = cls(layers, comfy.ops.disable_weight_init)
        model.load_state_dict(weights, assign=True)
        return model.float().eval()

    def embed(self, images):
        embeddings = []
        for batch in images.split(8):
            pixels = batch[..., :3].movedim(-1, 1).to(device="cpu", dtype=torch.float32)
            face = F.interpolate(pixels, (112, 112), mode="bilinear", align_corners=False, antialias=True)
            features = self(face * 2 - 1).detach()
            if not torch.isfinite(features).all() or (features.norm(dim=1) == 0).any():
                raise ValueError("Invalid ArcFace embedding")
            embeddings.append(F.normalize(features, dim=1))
        return torch.cat(embeddings)
