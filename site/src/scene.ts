import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import type { Interval } from './math';

export const SPATIAL = ['x', 'y', 'z'] as const;
export const COLORS = ['r', 'g', 'b'] as const;
export const CHANNELS = [...SPATIAL, ...COLORS] as const;
export type Channel = (typeof CHANNELS)[number];
/** Which dimension (index) feeds each channel; null = channel unused. */
export type Mapping = Record<Channel, number | null>;

/** Value used by a color channel with no dimension (or no answer yet). */
const NEUTRAL = 0.5;
/** Minimum thickness so a flat or point-like polytope still renders. */
const MIN_SIZE = 0.004;

const cssVar = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Three.js view of the polytope inside the reference cube [0, 1]³. */
export class PolytopeView {
  private renderer: THREE.WebGLRenderer;
  private labels: CSS2DRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(40, 1, 0.01, 100);
  private controls: OrbitControls;
  private reference = new THREE.Group();
  private faces: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>;
  private edges: THREE.LineSegments<THREE.EdgesGeometry, THREE.LineBasicMaterial>;
  private corners: THREE.InstancedMesh;
  private axisLabels: Record<'x' | 'y' | 'z', HTMLElement> = {} as never;
  private tmp = new THREE.Object3D();

  constructor(private container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.append(this.renderer.domElement);

    this.labels = new CSS2DRenderer();
    this.labels.domElement.className = 'scene-labels';
    container.append(this.labels.domElement);

    this.camera.position.set(1.7, 1.3, 2.1);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.controls.minDistance = 1.2;
    this.controls.maxDistance = 6;

    const box = new THREE.BoxGeometry(1, 1, 1);
    this.faces = new THREE.Mesh(
      box,
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }),
    );
    this.edges = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial());
    this.corners = new THREE.InstancedMesh(
      new THREE.SphereGeometry(0.022, 16, 12),
      new THREE.MeshBasicMaterial(),
      8,
    );
    this.scene.add(this.reference, this.faces, this.edges, this.corners);

    this.buildReference();
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => this.buildReference());

    new ResizeObserver(() => this.resize()).observe(container);
    this.resize();
  }

  /** Reference cube, axes and labels; rebuilt when the theme changes. */
  buildReference(): void {
    this.reference.clear();
    const muted = new THREE.Color(cssVar('--line') || '#888');
    const strong = new THREE.Color(cssVar('--muted') || '#666');

    const cube = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
      new THREE.LineDashedMaterial({ color: muted, dashSize: 0.03, gapSize: 0.03 }),
    );
    cube.computeLineDistances();
    this.reference.add(cube);

    const origin = new THREE.Vector3(-0.5, -0.5, -0.5);
    const dirs = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
    for (const axis of SPATIAL) {
      const end = origin.clone().add(dirs[axis].clone().multiplyScalar(1.12));
      this.reference.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([origin, end]),
          new THREE.LineBasicMaterial({ color: strong }),
        ),
      );
      const div = this.axisLabels[axis] ?? document.createElement('div');
      div.className = 'axis-label';
      this.axisLabels[axis] = div;
      const label = new CSS2DObject(div);
      label.position.copy(origin.clone().add(dirs[axis].clone().multiplyScalar(1.22)));
      this.reference.add(label);

      const one = document.createElement('div');
      one.className = 'tick-label';
      one.textContent = '1';
      const tick = new CSS2DObject(one);
      tick.position.copy(origin.clone().add(dirs[axis]));
      this.reference.add(tick);
    }
    const zero = document.createElement('div');
    zero.className = 'tick-label';
    zero.textContent = '0';
    const zeroLabel = new CSS2DObject(zero);
    zeroLabel.position.copy(origin).add(new THREE.Vector3(-0.05, -0.05, 0));
    this.reference.add(zeroLabel);
  }

  private resize(): void {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.labels.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  /**
   * values: what each dimension covers right now (interval, point, or null).
   * Static dimensions on X/Y/Z stretch the polytope; fluid ones arrive as points.
   * Color channels use the interval midpoint (constant when static, pulsing when fluid).
   */
  update(values: (Interval | null)[], mapping: Mapping, axisNames: Record<'x' | 'y' | 'z', string>): void {
    const extent = (axis: 'x' | 'y' | 'z'): Interval => {
      const i = mapping[axis];
      return (i !== null && values[i]) || [0, 0];
    };
    const [x, y, z] = SPATIAL.map(extent);
    const size = new THREE.Vector3(x[1] - x[0], y[1] - y[0], z[1] - z[0]);
    const center = new THREE.Vector3((x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2).subScalar(0.5);

    for (const obj of [this.faces, this.edges]) {
      obj.position.copy(center);
      obj.scale.set(Math.max(size.x, MIN_SIZE), Math.max(size.y, MIN_SIZE), Math.max(size.z, MIN_SIZE));
    }
    let k = 0;
    for (const cx of x)
      for (const cy of y)
        for (const cz of z) {
          this.tmp.position.set(cx - 0.5, cy - 0.5, cz - 0.5);
          this.tmp.updateMatrix();
          this.corners.setMatrixAt(k++, this.tmp.matrix);
        }
    this.corners.instanceMatrix.needsUpdate = true;

    const channel = (c: 'r' | 'g' | 'b') => {
      const i = mapping[c];
      const v = i !== null ? values[i] : null;
      return v ? (v[0] + v[1]) / 2 : NEUTRAL;
    };
    const color = new THREE.Color().setRGB(channel('r'), channel('g'), channel('b'), THREE.SRGBColorSpace);
    this.faces.material.color.copy(color);
    this.edges.material.color.copy(color);
    (this.corners.material as THREE.MeshBasicMaterial).color.copy(color);
    this.container.style.setProperty('--polytope', `#${color.getHexString(THREE.SRGBColorSpace)}`);

    for (const axis of SPATIAL) this.axisLabels[axis].textContent = `${axis.toUpperCase()} · ${axisNames[axis]}`;
  }

  render(): void {
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.labels.render(this.scene, this.camera);
  }
}
