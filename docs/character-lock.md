# Character Lock for Flux and Wan

Use one approved identity across independent shots. The sampler keeps its own seed, prompt, motion and composition. This feature uses local weights and makes no calls to a face service.

## Prepare the worker

Supply licensed weights for the intended model. No face datasets or trained weights are included.

| Folder | Expected safetensors |
| --- | --- |
| `models/arcface` | InsightFace-style ArcFace IResNet backbone with four residual stages, 112×112 RGB input and a 512-dimensional output. Use a PyTorch state dictionary with `conv1`, `layer1` through `layer4`, `fc` and `features`. |
| `models/ipadapter` | IP-Adapter FaceID trained for the selected denoiser. The two-layer GELU projector uses `image_proj.proj.0`, `image_proj.proj.2` and `image_proj.norm`. Each block has `ip_adapter.N.to_k_ip.weight` and `to_v_ip.weight` with shape [denoiser width, token width]. Numeric order maps to Wan blocks or Flux double blocks followed by optional single blocks. |
| `models/loras` | Optional character LoRA matching the same diffusion model. |

To flatten local PyTorch state dictionaries, use `python -m scripts.convert_character_weights source.pt target.safetensors`. This accepts tensor-only weights, including nested `image_proj` and `ip_adapter` dictionaries. Conversion preserves the trained architecture. An SDXL adapter is incompatible with Flux and Wan.

## Authorize a reference

Obtain permission for the intended use. The project consent authority signs the reference batch and the exact weights after approval. Keep the private key on a separate trusted machine. The signature records the authority's approval. It cannot establish consent by itself or prevent a different graph from bypassing this node.

The packaging machine needs `cryptography>=40`. Generate a key once, store it securely, and distribute its raw public key as 64 hex characters.

```bash
umask 077
openssl genpkey -algorithm Ed25519 -out authority.pem
openssl pkey -in authority.pem -pubout -outform DER | tail -c 32 | od -An -v -tx1 | tr -d ' \n'
```

Use aligned, single-face RGB crops of the same size in a fixed order. The signing tool applies EXIF orientation and signs the decoded pixels. Do not resize or reorder the reference batch after approval. Omit `--lora` for an adapter-only lock.

```bash
python -m scripts.sign_character_consent \
  --key authority.pem --project studio --character cast-a \
  --expires 2027-06-01T00:00:00+00:00 \
  --arcface models/arcface/backbone.safetensors \
  --adapter models/ipadapter/wan-faceid.safetensors \
  --lora models/loras/cast-a.safetensors \
  front.png three-quarter.png > consent.json
```

Configure the worker's `RJ_CHARACTER_PUBLIC_KEY` with the public hex value and `RJ_CHARACTER_PROJECT` with the project ID. Isolate projects and use pseudonyms. The token contains file and pixel hashes and can appear in prompts and saved workflow metadata. Keep references, tokens, previews, memory and job histories access-controlled. Approvals expire at the signed UTC instant. Rotate the trusted key and restart the worker to invalidate existing approvals early.

## Build and check a sequence

1. Load a Flux or Wan MODEL. Batch the approved reference crops and connect them to **Character Lock (Multi-Shot FaceID)**. Paste the signed JSON into **consent** and select the signed weights. Select **none** when no LoRA was signed. The node averages normalized ArcFace identities and computes adapter keys and values once for all branches. It checks approval again at sampling.
2. Fan the locked MODEL out to each shot's sampler. For compatible ControlNets, use **Character Shot (OpenPose + Depth)** for each shot. Feed an OpenPose map, a pose ControlNet, and optionally the corresponding depth map and depth ControlNet. Connect a VAE if the controls require it. The controls retain independent strengths and stack on existing conditioning. Use equal frame counts or one shared map. For Wan VACE, chain the existing **WanVaceToVideo** node twice, appending pose and depth control videos with the same dimensions and length and independent strengths. Use its final conditioning and latent with the locked Wan VACE model.
3. Batch decoded shots in order. Connect the **character** output and either aligned RGB face crops or full frames with SDPose/OpenPose `POSE_KEYPOINT` facial landmarks to **Character Consistency (ArcFace)**. Full frames need one tracked face per frame. Missing or ambiguous tracks fail closed.
4. Connect **passing shots** to downstream export. Scores must be strictly greater than the threshold (default 0.90). With **strict** enabled, one miss stops this path. Otherwise, only passing images are forwarded, in their original order. An empty passing batch means every shot needs review. Gate export on **passed** when the sequence must stay intact. A cosine score measures embedding similarity, not permission or proof of identity.

For R38 automation, submit the same graph through the standard prompt API. Use Preview Any on **shot report** to read it in job history. R09 and R23 can consume the local JSON alongside their asset references. The report has schema `r17.character.v1`, project, character, ordered similarity scores, threshold and one-based `failed_shots`. It contains no embeddings or reference images. Evaluate the 0.90 target on approved, representative shots with the production checkpoint and adapter.
