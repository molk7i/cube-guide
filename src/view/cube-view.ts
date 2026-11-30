// view/：three.js でキューブを描き、指・マウスで視点を回せるようにする（FR-04, #12）
// 必要なときだけ描き直す（回しているとき・状態が変わったとき）。スマホの電池を減らさないため
import {
  AmbientLight, BoxGeometry, Color, DirectionalLight, Group, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, Vector3, WebGLRenderer,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SOLVED, type Face, type State } from '../cube';
import { BLANK_COLOR, BODY_COLOR, STANDARD_COLORS, type FaceColors } from './colors';
import { CUBIE_SIZE, STICKER_SIZE, cubiePositions, stickerPlacement } from './layout';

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
