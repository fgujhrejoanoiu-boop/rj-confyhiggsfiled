import "./rolldown-runtime-BRpiWFbD.js";
import { At as ShaderMaterial, F as Color, Gt as Vector2, J as HalfFloatType, Jt as WebGLRenderTarget, Ot as SRGBColorSpace, _t as OrthographicCamera, bt as PlaneGeometry, dt as Mesh, g as FXAAShader, kt as Scene, x as WebGLRenderer } from "./vendor-three-C55VgIXk.js";
// packages/viewport3d/src/three/highPrecisionOutput.ts
var FXAA_SAMPLE = "return texture( tex2D, uv );";
var resolveVertexShader = `
  uniform vec2 uvScale;
  varying vec2 vUv;

  void main() {
    vUv = uv * uvScale;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;
function createRegionFxaaFragmentShader() {
	return FXAAShader.fragmentShader.replace("uniform vec2 resolution;", "uniform vec2 resolution;\nuniform vec2 uvScale;").replace(FXAA_SAMPLE, "return texture( tex2D, clamp( uv, 0.5 * resolution, uvScale - 0.5 * resolution ) );");
}
function createHighPrecisionTarget(width = 1, height = 1) {
	const target = new WebGLRenderTarget(width, height, {
		type: HalfFloatType,
		depthBuffer: true
	});
	return Object.assign(target, { isXRRenderTarget: true });
}
function ensureTargetSize(target, width, height) {
	if (target.width >= width && target.height >= height) return;
	target.setSize(Math.max(target.width, width), Math.max(target.height, height));
}
function createFxaaResolve() {
	const material = new ShaderMaterial({
		uniforms: {
			tDiffuse: { value: null },
			resolution: { value: new Vector2() },
			uvScale: { value: new Vector2(1, 1) }
		},
		vertexShader: resolveVertexShader,
		fragmentShader: createRegionFxaaFragmentShader(),
		blending: 0,
		depthTest: false,
		depthWrite: false
	});
	const geometry = new PlaneGeometry(2, 2);
	const quad = new Mesh(geometry, material);
	quad.frustumCulled = false;
	const scene = new Scene();
	scene.add(quad);
	const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
	return {
		render(renderer, source, width, height) {
			material.uniforms.tDiffuse.value = source.texture;
			material.uniforms.resolution.value.set(1 / source.width, 1 / source.height);
			material.uniforms.uvScale.value.set(width / source.width, height / source.height);
			renderer.setRenderTarget(null);
			renderer.setScissorTest(false);
			renderer.setViewport(0, 0, width, height);
			renderer.render(scene, camera);
		},
		dispose() {
			geometry.dispose();
			material.dispose();
		}
	};
}
// packages/viewport3d/src/three/sharedWebGLRenderer.ts
function createRendererViewState() {
	return {
		toneMapping: 0,
		toneMappingExposure: 1,
		outputColorSpace: SRGBColorSpace,
		clearColor: new Color(0),
		clearAlpha: 0
	};
}
function applyRendererViewState(renderer, state) {
	renderer.toneMapping = state.toneMapping;
	renderer.toneMappingExposure = state.toneMappingExposure;
	renderer.outputColorSpace = state.outputColorSpace;
	renderer.setClearColor(state.clearColor, state.clearAlpha);
}
var sharedRenderer = null;
var viewCount = 0;
var sharedHighPrecisionTarget = null;
var sharedFxaaResolve = null;
function createSharedRenderer() {
	const renderer = new WebGLRenderer({
		alpha: true,
		antialias: true
	});
	renderer.setPixelRatio(1);
	renderer.setSize(300, 300);
	renderer.autoClear = false;
	renderer.outputColorSpace = SRGBColorSpace;
	return renderer;
}
function acquireSharedRenderer() {
	sharedRenderer ??= createSharedRenderer();
	viewCount++;
	const renderer = sharedRenderer;
	let released = false;
	return {
		renderer,
		release() {
			if (released) return;
			released = true;
			viewCount--;
			if (viewCount > 0 || sharedRenderer !== renderer) return;
			sharedRenderer = null;
			sharedHighPrecisionTarget?.dispose();
			sharedHighPrecisionTarget = null;
			sharedFxaaResolve?.dispose();
			sharedFxaaResolve = null;
			renderer.forceContextLoss();
			renderer.domElement.dispatchEvent(new Event("webglcontextlost", {
				bubbles: true,
				cancelable: true
			}));
			renderer.dispose();
		}
	};
}
function ensureRendererSize(renderer, width, height) {
	const size = renderer.getSize(new Vector2());
	if (size.width >= width && size.height >= height) return;
	renderer.setSize(Math.max(size.width, width), Math.max(size.height, height));
}
function ensureSharedHighPrecisionTarget(width, height) {
	sharedHighPrecisionTarget ??= createHighPrecisionTarget();
	ensureTargetSize(sharedHighPrecisionTarget, width, height);
	return sharedHighPrecisionTarget;
}
function resolveHighPrecisionTarget(renderer, source, width, height) {
	sharedFxaaResolve ??= createFxaaResolve();
	sharedFxaaResolve.render(renderer, source, width, height);
}
export { ensureSharedHighPrecisionTarget as a, ensureRendererSize as i, applyRendererViewState as n, resolveHighPrecisionTarget as o, createRendererViewState as r, createHighPrecisionTarget as s, acquireSharedRenderer as t };
