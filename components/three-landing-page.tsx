"use client";

import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import { ChallengeCard } from "@/components/challenge-card";
import { ButtonLink, EmptyState } from "@/components/ui";

interface ThreeLandingPageProps {
  preview: any[];
}

export default function ThreeLandingPage({ preview }: ThreeLandingPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let active = true;
    let animationId: number;
    let onMouseMove: (e: MouseEvent) => void;
    let onResize: () => void;
    const disposables: { dispose: () => void }[] = [];
    let renderer: any;
    let mainTimeline: any;
    let ScrollTriggerRef: any = null;

    // Load Three.js and GSAP dynamically on the client side only to protect SSR
    Promise.all([
      import("three"),
      import("gsap"),
      import("gsap/ScrollTrigger")
    ]).then(([THREE, { gsap }, { ScrollTrigger }]) => {
      if (!active) return;

      ScrollTriggerRef = ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      if (!canvasRef.current || !containerRef.current) return;

      // 1. Scene Setup
      const scene = new THREE.Scene();
      scene.fog = new THREE.Fog("#fff7ed", 6, 26);

      // 2. Camera Setup
      const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.set(0, 0, 7);
      const cameraTarget = new THREE.Vector3(0, 0, 0);

      // 3. Renderer Setup
      renderer = new THREE.WebGLRenderer({
        canvas: canvasRef.current,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;

      // 4. Lighting Setup
      const hemiLight = new THREE.HemisphereLight(0xffffff, 0xfff7ed, 1.4);
      scene.add(hemiLight);

      const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
      dirLight.position.set(5, 12, 10);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 2048;
      dirLight.shadow.mapSize.height = 2048;
      dirLight.shadow.camera.near = 0.5;
      dirLight.shadow.camera.far = 30;
      dirLight.shadow.camera.left = -6;
      dirLight.shadow.camera.right = 6;
      dirLight.shadow.camera.top = 6;
      dirLight.shadow.camera.bottom = -6;
      dirLight.shadow.bias = -0.0005;
      dirLight.shadow.radius = 4;
      scene.add(dirLight);

      // Point lights for glass refractions
      const blueRefractionLight = new THREE.PointLight(0xbae6fd, 4, 15);
      blueRefractionLight.position.set(-6, 3, 2);
      scene.add(blueRefractionLight);

      const peachRefractionLight = new THREE.PointLight(0xfdba74, 4, 15);
      peachRefractionLight.position.set(6, -3, 2);
      scene.add(peachRefractionLight);

      // internal trophy glow
      const trophyLight = new THREE.PointLight(0xfdba74, 0, 10);
      trophyLight.position.set(0, -1.2, -15);
      scene.add(trophyLight);

      // 5. Procedural 3D Objects Setup
      const crystalGeo = new THREE.IcosahedronGeometry(1.2, 0);
      disposables.push(crystalGeo);
      const crystalMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.05,
        metalness: 0.0,
        transmission: 1.0,
        opacity: 1.0,
        transparent: true,
        ior: 1.65,
        thickness: 1.6,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        side: THREE.DoubleSide
      });
      disposables.push(crystalMat);
      const crystal = new THREE.Mesh(crystalGeo, crystalMat);
      crystal.castShadow = true;
      crystal.receiveShadow = true;
      scene.add(crystal);

      // Obstacles
      const frostedMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.2,
        transmission: 0.75,
        thickness: 1.2,
        clearcoat: 0.5,
        transparent: true,
        opacity: 0.9,
        side: THREE.DoubleSide
      });
      disposables.push(frostedMat);
      
      const obstacleGroup = new THREE.Group();

      // Rings
      const ringGeo = new THREE.TorusGeometry(2.0, 0.12, 16, 100);
      disposables.push(ringGeo);
      const ringPositions = [-3, -8, -13];
      ringPositions.forEach((z) => {
        const ring = new THREE.Mesh(ringGeo, frostedMat);
        ring.position.set(0, 0, z);
        ring.castShadow = true;
        ring.receiveShadow = true;
        obstacleGroup.add(ring);
      });

      // Pillars
      const pillarGeo = new THREE.CylinderGeometry(0.2, 0.2, 8, 32);
      disposables.push(pillarGeo);
      const pillars = [
        { x: -2.8, y: 0, z: -5 },
        { x: 2.8, y: 0, z: -7.5 },
        { x: -2.8, y: 0, z: -10 },
        { x: 2.8, y: 0, z: -12.5 }
      ];
      pillars.forEach((pos) => {
        const pillar = new THREE.Mesh(pillarGeo, frostedMat);
        pillar.position.set(pos.x, pos.y, pos.z);
        pillar.castShadow = true;
        pillar.receiveShadow = true;
        obstacleGroup.add(pillar);
      });
      scene.add(obstacleGroup);

      // Orbit Spheres
      const orbitGroup = new THREE.Group();
      orbitGroup.position.set(0, 0, -15);
      orbitGroup.scale.set(0.001, 0.001, 0.001);

      const sphereColors = [0xfdba74, 0xbae6fd, 0xddd6fe];
      const spherePositions = [
        { x: 1.8, y: 0.5, z: 0 },
        { x: -1.2, y: -1.2, z: 1.0 },
        { x: -0.6, y: 1.5, z: -1.2 }
      ];
      spherePositions.forEach((pos, idx) => {
        const mat = new THREE.MeshBasicMaterial({ color: sphereColors[idx] });
        disposables.push(mat);
        const geo = new THREE.SphereGeometry(0.18, 32, 32);
        disposables.push(geo);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(pos.x, pos.y, pos.z);
        orbitGroup.add(mesh);
      });
      scene.add(orbitGroup);

      // Pedestal
      const pedestalGeo = new THREE.CylinderGeometry(1.5, 1.8, 3.5, 8);
      disposables.push(pedestalGeo);
      const pedestalMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.15,
        metalness: 0.05
      });
      disposables.push(pedestalMat);
      const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
      pedestal.position.set(0, -6.5, -15);
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;
      scene.add(pedestal);

      // Shadow Plane
      const floorGeo = new THREE.PlaneGeometry(50, 50);
      disposables.push(floorGeo);
      const floorMat = new THREE.ShadowMaterial({ opacity: 0.05 });
      disposables.push(floorMat);
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = -2.6;
      floor.receiveShadow = true;
      scene.add(floor);

      // 6. Interactive Mouse Events
      let mouseX = 0;
      let mouseY = 0;
      let targetRotationX = 0;
      let targetRotationY = 0;

      onMouseMove = (e: MouseEvent) => {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
      };
      window.addEventListener("mousemove", onMouseMove);

      // 7. GSAP ScrollTrigger Timeline
      mainTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: "body",
          start: "top top",
          end: "bottom bottom",
          scrub: 1.2
        }
      });

      // Section 1 -> Section 2
      mainTimeline.to(crystal.position, { z: -15, duration: 1.5, ease: "power1.inOut" }, 0);
      mainTimeline.to(camera.position, { z: -8, duration: 1.5, ease: "power1.inOut" }, 0);
      mainTimeline.to(cameraTarget, { z: -15, duration: 1.5, ease: "power1.inOut" }, 0);

      // Section 2 -> Section 3
      mainTimeline.to(camera.position, { x: 3.5, y: 1.2, z: -11, duration: 1.5, ease: "power1.inOut" }, 1.5);
      mainTimeline.to(orbitGroup.scale, { x: 1, y: 1, z: 1, duration: 1.0, ease: "back.out(1.7)" }, 1.8);

      // Section 3 -> Section 4
      mainTimeline.to(crystal.position, { y: -0.9, duration: 1.5, ease: "bounce.out" }, 3.0);
      mainTimeline.to(pedestal.position, { y: -2.7, duration: 1.5, ease: "power2.out" }, 3.0);
      mainTimeline.to(camera.position, { x: 0, y: 0.3, z: -10, duration: 1.5, ease: "power1.inOut" }, 3.0);
      mainTimeline.to(cameraTarget, { y: -0.9, duration: 1.5, ease: "power1.inOut" }, 3.0);
      mainTimeline.to(trophyLight, { intensity: 4.5, duration: 1.0 }, 3.5);

      orbitGroup.children.forEach((mesh) => {
        mainTimeline.to(mesh.position, {
          x: mesh.position.x * 0.7,
          y: mesh.position.y * 0.7 + 0.3,
          z: mesh.position.z * 0.7,
          duration: 1.0
        }, 3.0);
      });

      // 8. Resize Handler
      onResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener("resize", onResize);

      // 9. Render Loop
      const clock = new THREE.Clock();

      const tick = () => {
        if (!active) return;
        const elapsedTime = clock.getElapsedTime();

        targetRotationY += (mouseX * 0.25 - targetRotationY) * 0.05;
        targetRotationX += (-mouseY * 0.25 - targetRotationX) * 0.05;

        if (crystal) {
          if (crystal.position.y > -0.5) {
            crystal.position.y = Math.sin(elapsedTime * 2.0) * 0.08;
          }
          crystal.rotation.y = elapsedTime * 0.15 + targetRotationY;
          crystal.rotation.x = elapsedTime * 0.08 + targetRotationX;
        }

        if (orbitGroup) {
          orbitGroup.rotation.y = -elapsedTime * 1.2;
          orbitGroup.rotation.x = Math.sin(elapsedTime * 0.4) * 0.15;
        }

        camera.lookAt(cameraTarget);
        renderer.render(scene, camera);

        animationId = requestAnimationFrame(tick);
      };

      tick();
    });

    return () => {
      active = false;
      cancelAnimationFrame(animationId);
      if (onMouseMove) window.removeEventListener("mousemove", onMouseMove);
      if (onResize) window.removeEventListener("resize", onResize);
      
      if (mainTimeline) {
        mainTimeline.kill();
      }
      if (ScrollTriggerRef) {
        ScrollTriggerRef.getAll().forEach((trigger: any) => trigger.kill());
      }
      
      disposables.forEach((resource) => resource.dispose());
      if (renderer) renderer.dispose();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full">
      {/* 3D WebGL Canvas fixed to background */}
      <canvas ref={canvasRef} className="fixed top-0 left-0 w-screen h-screen z-[1] pointer-events-none" />

      {/* Floating UI Overlays */}
      <div className="relative w-full z-[2] pointer-events-none">
        
        {/* HERO SECTION */}
        <section className="section" id="hero">
          <div className="section-content pointer-events-auto">
            <div className="eyebrow">SolveSprint League</div>
            <h1 className="mt-4">Where Ideas Compete & Win.</h1>
            <p>SolveSprint connects ambitious high school student innovators with university organizations and local chapters to solve real-world challenges, build technical prototypes, and earn public recognition.</p>
            <div className="btn-group">
              <ButtonLink href="/challenges" className="btn btn-primary">Browse Challenges</ButtonLink>
              <ButtonLink href="/student/signup" variant="secondary" className="btn btn-secondary">Join as Student</ButtonLink>
            </div>
          </div>
        </section>

        {/* SECTION 2: THE CHALLENGE */}
        <section className="section section-right" id="challenges">
          <div className="section-content pointer-events-auto">
            <div className="eyebrow">Frictionless Innovation</div>
            <h1 className="mt-4">Navigate the Challenge.</h1>
            <p>Step away from standard textbooks. Build real, structured submissions proposed by collegiate organizations. Overcome obstacles, optimize according to customized grading rubrics, and deliver code, models, or decks.</p>
            <div className="btn-group">
              <ButtonLink href="/challenges" className="btn btn-primary">View Directory</ButtonLink>
            </div>
          </div>
        </section>

        {/* SECTION 3: THE SUBMISSION */}
        <section className="section" id="collaboration">
          <div className="section-content pointer-events-auto">
            <div className="eyebrow">Collective Design</div>
            <h1 className="mt-4">Submit & Stand Out.</h1>
            <p>Assemble your team with a single click. Invite classmates to your workspace, manage pending invitations, and collaborate to deliver project repositories directly to active judges on the platform.</p>
            <div className="btn-group">
              <ButtonLink href="/student/signup" className="btn btn-primary">Start Team Workspace</ButtonLink>
            </div>
          </div>
        </section>

        {/* SECTION 4: THE AWARD / LEADERS */}
        <section className="section section-center" id="leaderboard">
          <div className="section-content pointer-events-auto max-w-4xl px-4">
            <div className="eyebrow">Trophy Showcase</div>
            <h1 className="mt-4">Claim Your Award.</h1>
            <p className="max-w-xl mx-auto">Gain recognition on the regional leaderboard. Real points are distributed by judges based on the structural validity and creative quality of your solutions.</p>
            
            {/* Live Database Challenges Directory Preview */}
            <div className="mt-12 w-full max-w-5xl mx-auto">
              {preview.length ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 text-left">
                  {preview.map((challenge: any) => (
                    <ChallengeCard key={challenge.id} challenge={challenge} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No active challenges yet"
                  body="Approved college and high-school outreach competitions will appear here soon."
                  icon={<Sparkles className="h-6 w-6" />}
                />
              )}
            </div>

            <div className="mt-12 flex flex-col gap-3 sm:flex-row justify-center">
              <ButtonLink href="/student/signup" className="btn btn-primary">Register Student</ButtonLink>
              <ButtonLink href="/organization/signup" variant="secondary" className="btn btn-secondary">Post a Competition</ButtonLink>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
