// view/：three.js でキューブを描き、指・マウスで視点を回せるようにする（FR-04, #12）
// 必要なときだけ描き直す（回しているとき・状態が変わったとき）。スマホの電池を減らさないため
import {
  AmbientLight, BoxGeometry, Color, DirectionalLight, Group, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, type Object3D, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, Shape, ShapeGeometry,
  Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SOLVED, type Face, type Move, type State } from '../cube';
import { BLANK_COLOR, BODY_COLOR, STANDARD_COLORS, type FaceColors } from './colors';
import { CUBIE_SIZE, STICKER_SIZE, cubiePositions, stickerPlacement } from './layout';
import { arrowPlacements } from './arrows';

const ARROW_COLOR = '#b026ff';   // シールの 6 色と見分けやすい紫
const ARROW_EDGE = '#ffffff';

/** +x 向きの矢印の形（長さ 2.1 くらい）。double なら矢じりを 2 つ重ねる（180°） */
function arrowShape(double: boolean, grow = 0): Shape {
  const w = 0.09 + grow, hw = 0.26 + grow, hl = 0.42 + grow;
  const tip = 1.0 + grow, tail = -1.0 - grow;
  const neck = tip - hl;
  const s = new Shape();
  s.moveTo(tail, -w);
  if (double) {
    const neck2 = neck - hl * 0.75;
    s.lineTo(neck2, -w); s.lineTo(neck2, -hw); s.lineTo(neck2 + hl, 0 - 0.001);
    s.lineTo(neck, -hw + 0.0001); s.lineTo(tip, 0); s.lineTo(neck, hw - 0.0001);
    s.lineTo(neck2 + hl, 0.001); s.lineTo(neck2, hw); s.lineTo(neck2, w);
  } else {
    s.lineTo(neck, -w); s.lineTo(neck, -hw); s.lineTo(tip, 0); s.lineTo(neck, hw); s.lineTo(neck, w);
  }
  s.lineTo(tail, w);
  s.closePath();
  return s;
}

const FACE_AXIS: Record<Face, [number, number, number]> = {
  U: [0, 1, 0], D: [0, -1, 0], R: [1, 0, 0], L: [-1, 0, 0], F: [0, 0, 1], B: [0, 0, -1],
};

export class CubeView {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(35, 1, 0.1, 100);
  private controls: OrbitControls;
  private stickers: MeshBasicMaterial[] = [];
  private colors: FaceColors = { ...STANDARD_COLORS };
  private state: State = SOLVED;
  private resizeObserver: ResizeObserver;
  private frameRequested = false;
  /** 小さな立方体とシールをまとめたもの。#15 の回転アニメーションで段ごとに動かす */
  readonly cube = new Group();
  /** 回す向きの矢印（#16）。段を回すときに一緒に回らないよう、cube とは別にする */
  private arrows = new Group();

  constructor(private container: HTMLElement) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.touchAction = 'none'; // 指で回すとき、ページがスクロールしないように

    // 少し斜め上から見る（U・F・R の 3 面が見える、よくある向き）
    this.camera.position.set(4.2, 4.2, 6.5);
    this.camera.lookAt(0, 0, 0);

    this.scene.add(new AmbientLight(0xffffff, 1.6));
    const light = new DirectionalLight(0xffffff, 1.4);
    light.position.set(5, 8, 6);
    this.scene.add(light);

    this.build();
    this.scene.add(this.cube);
    this.scene.add(this.arrows);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.enableDamping = true;
    this.controls.rotateSpeed = 0.9;
    this.controls.addEventListener('change', () => this.requestRender());

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();
  }

  private build() {
    const body = new MeshStandardMaterial({ color: BODY_COLOR, roughness: 0.6 });
    const box = new BoxGeometry(CUBIE_SIZE, CUBIE_SIZE, CUBIE_SIZE);
    for (const [x, y, z] of cubiePositions()) {
      const m = new Mesh(box, body);
      m.position.set(x, y, z);
      this.cube.add(m);
    }
    // シールは光の影響を受けない色にする（実物の色に近く、見分けやすい）
    const plane = new PlaneGeometry(STICKER_SIZE, STICKER_SIZE);
    for (let i = 0; i < 54; i++) {
      const { position, normal } = stickerPlacement(i);
      const mat = new MeshBasicMaterial();
      const m = new Mesh(plane, mat);
      m.position.set(...position);
      m.lookAt(new Vector3(...position).add(new Vector3(...normal)));
      m.userData.facelet = i;
      this.cube.add(m);
      this.stickers.push(mat);
    }
    this.paint();
  }

  private paint() {
    this.stickers.forEach((mat, i) => mat.color = new Color(this.colors[this.state[i] as Face] ?? BLANK_COLOR));
    this.requestRender();
  }

  /** 表示する状態を変える（54 文字、URFDLB。塗っていないマスは灰色） */
  setState(state: State) {
    this.state = state;
    this.paint();
  }

  /** 面の記号ごとの色を変える（読み取った実際の色を使うとき） */
  setColors(colors: Partial<FaceColors>) {
    this.colors = { ...this.colors, ...colors };
    this.paint();
  }

  /**
   * 1 手を回すアニメーション（#15）。回し終えたら to の状態を表示する。
   * 回している途中で次が来たら、前のが終わってから回す
   */
  animateMove(move: Move, to: State, ms = 400): Promise<void> {
    const run = () => this.turnLayer(move, ms).then(() => this.setState(to));
    this.queue = this.queue.then(run, run);
    return this.queue;
  }
  private queue: Promise<void> = Promise.resolve();

  private turnLayer(move: Move, ms: number): Promise<void> {
    const axis = new Vector3(...FACE_AXIS[move[0] as Face]);
    // 外から見て時計回り＝外向きの軸のまわりに -90°（右手系）
    const quarter = move.endsWith('2') ? 2 : move.endsWith("'") ? -1 : 1;
    const angle = -Math.PI / 2 * quarter;
    // 回す段の部品（立方体とシール）を集め、回転用のグループに入れる
    const pivot = new Group();
    this.cube.add(pivot);
    const layer = this.cube.children.filter(o => o !== pivot && o.position.dot(axis) > 0.5);
    const saved = layer.map(o => ({ o, p: o.position.clone(), q: o.quaternion.clone() }));
    layer.forEach(o => pivot.add(o));
    if (ms <= 0) return Promise.resolve(this.finishTurn(pivot, saved));
    return new Promise(resolve => {
      const t0 = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / ms);
        const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;   // ゆっくり始まり、ゆっくり止まる
        pivot.quaternion.setFromAxisAngle(axis, angle * eased);
        this.renderNow();
        if (t < 1) requestAnimationFrame(step);
        else { this.finishTurn(pivot, saved); resolve(); }
      };
      requestAnimationFrame(step);
    });
  }

  /** 回し終えたら、部品を元の位置に戻す（色は setState で塗り直すので、見た目は回したあとになる） */
  private finishTurn(pivot: Group, saved: { o: Object3D; p: Vector3; q: Quaternion }[]) {
    for (const { o, p, q } of saved) {
      this.cube.add(o);
      o.position.copy(p);
      o.quaternion.copy(q);
    }
    this.cube.remove(pivot);
  }

  private renderNow() {
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  /** 次に回す手の向きを、まわりの面に矢印で示す。null なら消す（#16, FR-14） */
  showArrows(move: Move | null) {
    for (const child of [...this.arrows.children]) {
      this.arrows.remove(child);
      if (child instanceof Mesh) child.geometry.dispose();
    }
    if (move) {
      const fill = new MeshBasicMaterial({ color: ARROW_COLOR });
      const edge = new MeshBasicMaterial({ color: ARROW_EDGE });
      for (const a of arrowPlacements(move)) {
        const x = new Vector3(...a.dir), z = new Vector3(...a.normal), y = z.clone().cross(x);
        const basis = new Matrix4().makeBasis(x, y, z);
        // 白い縁を少し大きく下に敷き、どの色のシールの上でも見えるようにする
        for (const [mat, grow, lift] of [[edge, 0.06, 0.02], [fill, 0, 0.03]] as const) {
          const m = new Mesh(new ShapeGeometry(arrowShape(a.double, grow)), mat);
          m.quaternion.setFromRotationMatrix(basis);
          m.position.set(...a.center).addScaledVector(z, lift);
          this.arrows.add(m);
        }
      }
    }
    this.requestRender();
  }

  /** 視点を最初の向きに戻す */
  resetView() {
    this.controls.reset();
    this.requestRender();
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.container;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.requestRender();
  }

  requestRender() {
    if (this.frameRequested) return;
    this.frameRequested = true;
    requestAnimationFrame(() => {
      this.frameRequested = false;
      // 指を離したあとの慣性の間は、止まるまで描き続ける
      if (this.controls.update()) this.requestRender();
      this.renderer.render(this.scene, this.camera);
    });
  }

  dispose() {
    this.resizeObserver.disconnect();
    this.controls.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
