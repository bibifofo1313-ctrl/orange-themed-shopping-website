"use client";

import { cn } from "@/lib/utils";
import { useTheme } from "next-themes";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";

type DottedSurfaceProps = React.ComponentProps<"div">;

export function DottedSurface({
  children,
  className,
  ...props
}: DottedSurfaceProps) {
  const { resolvedTheme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return undefined;
    }

    const separation = 150;
    const amountX = 40;
    const amountY = 60;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 1, 10000);
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
    });

    const fogColor =
      resolvedTheme === "dark" ? new THREE.Color(0x050505) : new THREE.Color(0xffffff);
    scene.fog = new THREE.Fog(fogColor, 2000, 10000);

    camera.position.set(0, 355, 1220);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(fogColor, 0);
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.pointerEvents = "none";

    container.appendChild(renderer.domElement);

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(amountX * amountY * 3);
    const colors = new Float32Array(amountX * amountY * 3);
    const dotColor = resolvedTheme === "dark" ? [0.82, 0.82, 0.82] : [0.1, 0.1, 0.1];

    let vertexIndex = 0;
    for (let ix = 0; ix < amountX; ix += 1) {
      for (let iy = 0; iy < amountY; iy += 1) {
        const x = ix * separation - (amountX * separation) / 2;
        const z = iy * separation - (amountY * separation) / 2;

        positions[vertexIndex] = x;
        positions[vertexIndex + 1] = 0;
        positions[vertexIndex + 2] = z;

        colors[vertexIndex] = dotColor[0];
        colors[vertexIndex + 1] = dotColor[1];
        colors[vertexIndex + 2] = dotColor[2];
        vertexIndex += 3;
      }
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 8,
      vertexColors: true,
      transparent: true,
      opacity: resolvedTheme === "dark" ? 0.6 : 0.78,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const updateRendererSize = () => {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    updateRendererSize();

    let count = 0;
    let animationId = 0;
    const positionAttribute = geometry.getAttribute("position") as THREE.BufferAttribute;
    const positionArray = positionAttribute.array as Float32Array;

    const animate = () => {
      animationId = window.requestAnimationFrame(animate);

      let index = 0;
      for (let ix = 0; ix < amountX; ix += 1) {
        for (let iy = 0; iy < amountY; iy += 1) {
          positionArray[index + 1] =
            Math.sin((ix + count) * 0.3) * 50 +
            Math.sin((iy + count) * 0.5) * 50;

          index += 3;
        }
      }

      positionAttribute.needsUpdate = true;
      renderer.render(scene, camera);
      count += 0.1;
    };

    window.addEventListener("resize", updateRendererSize);
    animate();

    return () => {
      window.removeEventListener("resize", updateRendererSize);
      window.cancelAnimationFrame(animationId);
      geometry.dispose();
      material.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [resolvedTheme]);

  return (
    <div
      ref={containerRef}
      className={cn("pointer-events-none fixed inset-0 z-0 overflow-hidden", className)}
      {...props}
    >
      {children ? <div className="relative z-10 size-full">{children}</div> : null}
    </div>
  );
}
