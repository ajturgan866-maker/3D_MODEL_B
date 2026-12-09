import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

interface MotorcycleColor {
  name: string;
  hex: string;
  value: number;
}

const MOTORCYCLE_COLORS: MotorcycleColor[] = [
  { name: 'Фиолетовый', hex: '#7c3aed', value: 0x7c3aed },
  { name: 'Сиреневый', hex: '#a78bfa', value: 0xa78bfa },
  { name: 'Красный', hex: '#dc2626', value: 0xdc2626 },
  { name: 'Синий', hex: '#2563eb', value: 0x2563eb },
  { name: 'Чёрный', hex: '#18181b', value: 0x18181b },
  { name: 'Белый', hex: '#f4f4f5', value: 0xf4f4f5 },
];

const CAMERA_VIEWS = [
  { id: '3/4', label: '3/4', pos: [4, 2.0, 5.2] as const },
  { id: 'front', label: 'Спереди', pos: [0, 1.4, 6.2] as const },
  { id: 'side', label: 'Сбоку', pos: [6.2, 1.5, 0] as const },
  { id: 'back', label: 'Сзади', pos: [0, 1.8, -6.2] as const },
];

const MOTORCYCLE_SPECS = [
  { key: 'Двигатель', value: '998 см³, 4 цилиндра' },
  { key: 'Мощность', value: '210 л.с.' },
  { key: 'Крутящий момент', value: '113 Н·м' },
  { key: 'Разгон 0–100 км/ч', value: '3.1 с' },
  { key: 'Максимальная скорость', value: '299 км/ч' },
  { key: 'Цена', value: 'по запросу' },
];

function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const bodyMaterialsRef = useRef<THREE.MeshPhongMaterial[]>([]);
  const autoRotateRef = useRef(false);

  const [selectedColor, setSelectedColor] = useState<MotorcycleColor>(MOTORCYCLE_COLORS[0]);
  const [activeView, setActiveView] = useState('3/4');
  const [autoRotate, setAutoRotate] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
      controlsRef.current.autoRotateSpeed = 1.8;
    }
  }, [autoRotate]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.set(4, 2.0, 5.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x2a2a35, 0.9);
    hemiLight.position.set(0, 20, 0);

    const keyLight = new THREE.DirectionalLight(0xfff8f0, 1.8);
    keyLight.position.set(6, 10, 8);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.0);
    fillLight.position.set(-7, 5, 5);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.4);
    rimLight.position.set(0, 7, -9);

    scene.add(ambientLight, hemiLight, keyLight, fillLight, rimLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 1.8;
    controls.target.set(0, 0, 0);
    controls.update();
    controlsRef.current = controls;

    let isCancelled = false;
    let loadedObject: THREE.Group | null = null;
    bodyMaterialsRef.current = [];

    const loadModel = async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}motorcycle.obj.gz`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const responseBytes = new Uint8Array(await res.arrayBuffer());
        if (isCancelled) return;
        const isGzip = responseBytes[0] === 0x1f && responseBytes[1] === 0x8b;
        let objText: string;

        if (isGzip) {
          const decompressedStream = new Blob([responseBytes])
            .stream()
            .pipeThrough(new DecompressionStream('gzip'));
          objText = await new Response(decompressedStream).text();
        } else {
          objText = new TextDecoder().decode(responseBytes);
        }

        if (isCancelled) return;
        const obj = new OBJLoader().parse(objText);

        const materialColors: Record<
          string,
          { color: number; specular?: number; shininess?: number; opacity?: number }
        > = {
          Body: { color: MOTORCYCLE_COLORS[0].value, specular: 0xffffff, shininess: 90 },
          Tire: { color: 0x09090b, specular: 0x222222, shininess: 35 },
          Rim: { color: 0x54525d, specular: 0xd4d4d8, shininess: 100 },
          Disc: { color: 0xa1a1aa, specular: 0xffffff, shininess: 110 },
          Frame: { color: 0x3f3f46, specular: 0x777777, shininess: 70 },
          Engine: { color: 0x27272a, specular: 0x777777, shininess: 55 },
          Seat: { color: 0x18181b, specular: 0x303030, shininess: 25 },
          Metal: { color: 0x71717a, specular: 0xffffff, shininess: 100 },
          Glass: { color: 0x312e81, specular: 0xffffff, shininess: 140, opacity: 0.6 },
          Light: { color: 0xf5f3ff, specular: 0xffffff, shininess: 140 },
          Exhaust: { color: 0x52525b, specular: 0xffffff, shininess: 100 },
        };

        obj.traverse((child) => {
          if (!(child instanceof THREE.Mesh)) return;
          const mats = Array.isArray(child.material) ? child.material : [child.material];
          mats.forEach((mat) => {
            if (!(mat instanceof THREE.MeshPhongMaterial)) return;
            const cfg = materialColors[mat.name] ?? {
              color: 0x333740,
              specular: 0x444444,
              shininess: 50,
            };
            mat.color.setHex(cfg.color);
            mat.specular.setHex(cfg.specular ?? 0x555555);
            mat.shininess = cfg.shininess ?? 60;
            if (cfg.opacity !== undefined) {
              mat.transparent = true;
              mat.opacity = cfg.opacity;
            }
            if (mat.name === 'Body') {
              bodyMaterialsRef.current.push(mat);
            }
            mat.needsUpdate = true;
          });
        });

        // Автомасштаб и центрирование модели
        const box = new THREE.Box3().setFromObject(obj);
        const maxDim = Math.max(...box.getSize(new THREE.Vector3()).toArray());
        if (maxDim > 0) obj.scale.setScalar(5 / maxDim);

        obj.updateMatrixWorld(true);
        const scaledBox = new THREE.Box3().setFromObject(obj);
        const center = scaledBox.getCenter(new THREE.Vector3());
        obj.position.sub(center);

        loadedObject = obj;
        scene.add(obj);
      } catch (err) {
        console.error('Ошибка загрузки модели:', err);
      }
    };

    loadModel();

    const updateSize = () => {
      if (!container.clientWidth || !container.clientHeight) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      isCancelled = true;
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
      if (loadedObject) scene.remove(loadedObject);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleColorSelect = (color: MotorcycleColor) => {
    setSelectedColor(color);
    bodyMaterialsRef.current.forEach((mat) => {
      mat.color.setHex(color.value);
      mat.needsUpdate = true;
    });
  };

  const handleViewSelect = (viewId: string) => {
    const view = CAMERA_VIEWS.find((v) => v.id === viewId);
    if (!view || !cameraRef.current || !controlsRef.current) return;
    setActiveView(viewId);
    cameraRef.current.position.set(view.pos[0], view.pos[1], view.pos[2]);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-brand">
          <span className="navbar-dot" />
          <span>AUTO SHOWROOM 3D</span>
        </div>

        <div className="navbar-actions">
          <button
            type="button"
            className={`nav-btn ${autoRotate ? 'active' : ''}`}
            onClick={() => setAutoRotate((prev) => !prev)}
          >
            {autoRotate ? 'Стоп вращение' : 'Автовращение'}
          </button>
          <button
            type="button"
            className="nav-btn"
            onClick={() => handleViewSelect('3/4')}
          >
            Сброс камеры
          </button>
          <a
            className="nav-btn nav-download"
            href={`${import.meta.env.BASE_URL}motorcycle.obj.gz`}
            download="motorcycle.obj.gz"
          >
            Скачать OBJ.GZ
          </a>
          <button
            type="button"
            className="nav-btn"
            onClick={() => setSidebarOpen((prev) => !prev)}
          >
            {sidebarOpen ? 'Скрыть панель' : 'Показать панель'}
          </button>
        </div>
      </header>

      <div className="workspace">
        <main className="stage">
          <div ref={containerRef} className="stage-canvas" />
          <div className="stage-hint">
            Вращайте мотоцикл мышью, колесо — приближение
          </div>
        </main>

        {sidebarOpen && (
          <aside className="sidebar">
            <div className="view-tabs">
              {CAMERA_VIEWS.map((view) => (
                <button
                  key={view.id}
                  type="button"
                  className={`view-tab ${activeView === view.id ? 'active' : ''}`}
                  onClick={() => handleViewSelect(view.id)}
                >
                  {view.label}
                </button>
              ))}
            </div>

            <div className="car-brand">SUPERSPORT</div>
            <h1 className="car-title">Violet R1</h1>
            <p className="car-desc">
              Спортивный мотоцикл в фиолетовом исполнении с агрессивной геометрией
            </p>

            <div className="section-label">Характеристики</div>
            <div className="specs-list">
              {MOTORCYCLE_SPECS.map((spec) => (
                <div key={spec.key} className="spec-row">
                  <span className="spec-key">{spec.key}</span>
                  <span className="spec-val">{spec.value}</span>
                </div>
              ))}
            </div>

            <div className="color-label">Цвет: {selectedColor.name}</div>
            <div className="color-swatches">
              {MOTORCYCLE_COLORS.map((color) => (
                <button
                  key={color.name}
                  type="button"
                  title={color.name}
                  className={`swatch ${selectedColor.name === color.name ? 'active' : ''}`}
                  style={{ backgroundColor: color.hex }}
                  onClick={() => handleColorSelect(color)}
                />
              ))}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default App;
