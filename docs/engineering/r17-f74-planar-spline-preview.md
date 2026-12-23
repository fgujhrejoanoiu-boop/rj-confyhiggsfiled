# F74 optional planar preview

A trusted worker provides an approved source PNG digest, shot/tenant and exact
pixel-coordinate keyframes. PCHIP samples a shape-preserving cubic interpolation;
OpenCV renders actual affine translation frames and measures adjacent-frame median
motion with sparse Lucas-Kanade optical flow, refusing insufficient texture.
Returns exact frame hashes and measured pixel error, not a 3D camera fidelity KPI.
Bounds: 512px per axis, 121 frames, translations up to one eighth of the raster,
inter-frame delta <=8 px. No model inference, true dolly/orbit, DAG motion-brush
execution or optical-flow smoothing, video storage or production policy authority.
Existing API remains a trajectory draft.

Run `PYTHONPATH=. python -m pytest -q scripts/ci/test_r17_f74_planar_spline.py`
with SciPy and opencv-python-headless.
