import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import type { ConcentrationTimeCurve } from "../core/pbpkTypes";
import {
  getThreeBodyPrototypeModel,
  type ThreeBodyMarker,
} from "./threeBodyModel";

export interface ThreeSyntheticBodyPanelProps {
  compoundName: string;
  curve: ConcentrationTimeCurve | null;
  selectedTimeH: number;
}

interface SceneController {
  dispose: () => void;
  updateMarkers: (markers: ThreeBodyMarker[]) => void;
}

const THREE_MODULE_URL = "https://esm.sh/three@0.170.0";

let threeRuntimePromise: Promise<Record<string, any>> | null = null;

function loadThreeRuntime(): Promise<Record<string, any>> {
  if (!threeRuntimePromise) {
    const moduleUrl = THREE_MODULE_URL;
    threeRuntimePromise = import(/* @vite-ignore */ moduleUrl) as Promise<Record<string, any>>;
  }

  return threeRuntimePromise;
}

function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "Not available";
  }

  return value < 0.01 && value > 0 ? value.toExponential(2) : value.toFixed(2);
}

function markerOpacity(intensity: number): number {
  return 0.36 + intensity * 0.64;
}

function markerLightIntensity(intensity: number): number {
  return 0.28 + intensity * 1.35;
}

export function ThreeSyntheticBodyPanel({
  compoundName,
  curve,
  selectedTimeH,
}: ThreeSyntheticBodyPanelProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SceneController | null>(null);
  const model = useMemo(
    () => getThreeBodyPrototypeModel(curve, selectedTimeH),
    [curve, selectedTimeH],
  );
  const latestMarkersRef = useRef(model.markers);
  const [rendererStatus, setRendererStatus] = useState<
    "loading" | "ready" | "unavailable"
  >("loading");

  latestMarkersRef.current = model.markers;

  useEffect(() => {
    let disposed = false;
    const container = containerRef.current;

    if (!container) {
      return undefined;
    }

    setRendererStatus("loading");

    loadThreeRuntime()
      .then((THREE) => {
        if (disposed) {
          return;
        }

        controllerRef.current?.dispose();
        controllerRef.current = createSceneController(
          THREE,
          container,
          latestMarkersRef.current,
        );
        setRendererStatus("ready");
      })
      .catch(() => {
        if (!disposed) {
          setRendererStatus("unavailable");
        }
      });

    return () => {
      disposed = true;
      controllerRef.current?.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.updateMarkers(model.markers);
  }, [model.markers]);

  return (
    <section
      aria-labelledby="three-body-title"
      style={{
        border: "1px solid #d8dee6",
        borderRadius: "8px",
        background: "#ffffff",
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
        padding: "16px",
        marginBottom: "18px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "14px",
        }}
      >
        <div>
          <h3
            id="three-body-title"
            style={{ margin: "0 0 4px", fontSize: "16px", lineHeight: 1.3 }}
          >
            3D Synthetic Body Prototype
          </h3>
          <p style={noteStyle}>
            Read-only Three.js schematic for {compoundName} at{" "}
            {formatNumber(model.selectedTimeH ?? selectedTimeH)} hours.
          </p>
        </div>
        <p style={{ ...noteStyle, maxWidth: "450px" }}>
          3D view is a schematic educational visualization. Not anatomical, not
          diagnostic, and not clinically validated.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "14px",
          alignItems: "stretch",
        }}
      >
        <div style={rendererFrameStyle}>
          <div ref={containerRef} style={rendererMountStyle} />
          {rendererStatus !== "ready" ? (
            <div style={rendererOverlayStyle}>
              {rendererStatus === "loading"
                ? "Loading 3D renderer..."
                : "3D renderer unavailable in this environment."}
            </div>
          ) : null}
        </div>

        <div style={{ display: "grid", gap: "12px", alignContent: "start" }}>
          <section style={legendPanelStyle}>
            <h4 style={legendTitleStyle}>3D Exposure Legend</h4>
            <p style={noteStyle}>
              Brighter/larger marker = higher simulated exposure. Schematic
              educational visualization only.
            </p>
          </section>

          <div style={{ display: "grid", gap: "8px" }}>
            {model.markers.map((marker) => (
              <div key={marker.label} style={markerRowStyle}>
                <span
                  aria-hidden="true"
                  style={{
                    width: `${14 + marker.intensity * 18}px`,
                    height: `${14 + marker.intensity * 18}px`,
                    border: `1px solid ${marker.color}`,
                    borderRadius: "999px",
                    background: marker.color,
                    boxShadow: `0 0 ${6 + marker.intensity * 14}px ${marker.color}`,
                    opacity: markerOpacity(marker.intensity),
                  }}
                />
                <span style={{ flex: "1 1 130px" }}>{marker.label}</span>
                <span style={{ color: "#334155", fontVariantNumeric: "tabular-nums" }}>
                  {formatNumber(marker.amountMg)} mg
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function createSceneController(
  THREE: Record<string, any>,
  container: HTMLDivElement,
  initialMarkers: ThreeBodyMarker[],
): SceneController {
  container.innerHTML = "";

  const width = Math.max(320, container.clientWidth || 520);
  const height = 360;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#f8fafc");

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
  camera.position.set(0, 0.2, 5.2);
  camera.lookAt(0, 0.05, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9ca3af, 1.55));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(2.8, 3.5, 4);
  scene.add(keyLight);

  const bodyGroup = new THREE.Group();
  scene.add(bodyGroup);

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    opacity: 0.18,
    roughness: 0.48,
    transparent: true,
  });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.64, 2.25, 10, 28), bodyMaterial);
  body.position.y = -0.05;
  bodyGroup.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.43, 28, 18),
    new THREE.MeshStandardMaterial({
      color: 0xbfdbfe,
      opacity: 0.2,
      roughness: 0.5,
      transparent: true,
    }),
  );
  head.position.y = 1.58;
  bodyGroup.add(head);

  const markerObjects = new Map<
    string,
    {
      light: any;
      material: any;
      mesh: any;
      sprite: any;
    }
  >();

  initialMarkers.forEach((marker) => {
    const material = new THREE.MeshStandardMaterial({
      color: marker.color,
      emissive: marker.color,
      emissiveIntensity: markerLightIntensity(marker.intensity),
      opacity: markerOpacity(marker.intensity),
      transparent: true,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), material);
    const light = new THREE.PointLight(marker.color, markerLightIntensity(marker.intensity), 1.4);
    const sprite = createTextSprite(THREE, marker.label);

    bodyGroup.add(mesh);
    bodyGroup.add(light);
    bodyGroup.add(sprite);
    markerObjects.set(marker.label, { light, material, mesh, sprite });
  });

  function updateMarkers(markers: ThreeBodyMarker[]) {
    markers.forEach((marker) => {
      const object = markerObjects.get(marker.label);

      if (!object) {
        return;
      }

      object.mesh.position.set(...marker.position);
      object.mesh.scale.setScalar(marker.radius);
      object.material.opacity = markerOpacity(marker.intensity);
      object.material.emissiveIntensity = markerLightIntensity(marker.intensity);
      object.light.position.set(...marker.position);
      object.light.intensity = markerLightIntensity(marker.intensity);
      object.sprite.position.set(marker.position[0], marker.position[1] + 0.24, marker.position[2]);
      object.sprite.material.opacity = 0.62 + marker.intensity * 0.38;
    });
  }

  updateMarkers(initialMarkers);

  let animationFrame = 0;
  const animate = () => {
    bodyGroup.rotation.y += 0.0035;
    renderer.render(scene, camera);
    animationFrame = window.requestAnimationFrame(animate);
  };
  animate();

  return {
    dispose: () => {
      window.cancelAnimationFrame(animationFrame);
      renderer.dispose();
      markerObjects.forEach((object) => {
        object.mesh.geometry.dispose();
        object.material.dispose();
        object.sprite.material.map?.dispose?.();
        object.sprite.material.dispose();
      });
      body.geometry.dispose();
      bodyMaterial.dispose();
      head.geometry.dispose();
      head.material.dispose();
      container.innerHTML = "";
    },
    updateMarkers,
  };
}

function createTextSprite(THREE: Record<string, any>, text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d");

  if (context) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "rgba(248, 250, 252, 0.92)";
    context.strokeStyle = "rgba(148, 163, 184, 0.8)";
    context.lineWidth = 4;
    context.beginPath();
    context.roundRect(14, 28, 484, 72, 18);
    context.fill();
    context.stroke();
    context.fillStyle = "#1f2937";
    context.font = "700 34px Inter, Arial, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, 256, 64);
  }

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({
    map: texture,
    opacity: 0.8,
    transparent: true,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.72, 0.18, 1);

  return sprite;
}

const legendPanelStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const legendTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "14px",
  lineHeight: 1.3,
};

const markerRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.35,
  minHeight: "42px",
  padding: "8px 10px",
};

const noteStyle: CSSProperties = {
  margin: 0,
  color: "#64748b",
  fontSize: "13px",
  lineHeight: 1.45,
};

const rendererFrameStyle: CSSProperties = {
  position: "relative",
  minHeight: "360px",
  overflow: "hidden",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
};

const rendererMountStyle: CSSProperties = {
  width: "100%",
  minHeight: "360px",
};

const rendererOverlayStyle: CSSProperties = {
  position: "absolute",
  inset: 0,
  display: "grid",
  placeItems: "center",
  background: "rgba(248, 250, 252, 0.86)",
  color: "#475569",
  fontSize: "14px",
  fontWeight: 700,
  padding: "16px",
  textAlign: "center",
};
