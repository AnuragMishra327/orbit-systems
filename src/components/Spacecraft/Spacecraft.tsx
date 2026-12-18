import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import type { MutableRefObject, RefObject } from 'react'
import * as THREE from 'three'

const FLIGHT_DURATION = 15
const EXPLOSION_DURATION = 3.0
const SPARK_COUNT = 170
const DEBRIS_COUNT = 22
const SMOKE_COUNT = 7

/*
  Model axes (in the GLB's own local space).
  Change these two if your model's nose or roof points elsewhere.
  NOSE: the direction the ship's front points.
  ROOF: the direction the ship's top surface points.
*/
const MODEL_NOSE_AXIS = new THREE.Vector3(0, 0, 1)
const MODEL_ROOF_AXIS = new THREE.Vector3(0, 1, 0)

// World up used for the roof. +Z points toward the viewer.
const WORLD_ROOF = new THREE.Vector3(0, 0, 1)

const ORIENT_RESPONSE = 6
const BANK_RESPONSE = 3
const BANK_LIMIT = 0.35
const BANK_GAIN = 0.12

type SpacecraftProps = {
  targetRef: RefObject<HTMLButtonElement | null>
}

type ExplosionProps = {
  impactTime: MutableRefObject<number>
  position: THREE.Vector3
}

type FlightProps = {
  targetRef: RefObject<HTMLButtonElement | null>
}

/* ----------------------------- Shaders ----------------------------- */

const PLANE_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const NOISE_GLSL = `
  float hash2(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash2(i);
    float b = hash2(i + vec2(1.0, 0.0));
    float c = hash2(i + vec2(0.0, 1.0));
    float d = hash2(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * vnoise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }
`

const FIRE_FRAGMENT = `
  uniform float uTime;
  uniform float uRadius;
  uniform float uOpacity;
  uniform float uSeed;
  varying vec2 vUv;
  ${NOISE_GLSL}
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    vec2 q = p + vec2(uSeed, uSeed * 0.37);

    // Shimmer-style warp of the sample space (approximates heat distortion)
    float warp = fbm(q * 1.6 + vec2(0.0, -uTime * 0.9));
    vec2 wp = p + (vec2(warp, warp * 0.6) - 0.5) * 0.22;

    float r = length(wp * vec2(1.0, 1.1));
    float n = fbm(q * 3.2 + vec2(0.0, -uTime * 2.2));
    float plume = max(wp.y, 0.0) * 0.35;

    float t = uRadius - r + (n - 0.5) * 0.55 + plume;
    float heat = clamp(t / max(uRadius, 0.001), 0.0, 1.0);

    vec3 deepRed = vec3(0.42, 0.02, 0.0);
    vec3 red     = vec3(0.90, 0.12, 0.0);
    vec3 orange  = vec3(1.00, 0.48, 0.08);
    vec3 yellow  = vec3(1.00, 0.86, 0.40);
    vec3 white   = vec3(1.00, 0.99, 0.92);

    vec3 col = mix(deepRed, red, smoothstep(0.0, 0.25, heat));
    col = mix(col, orange, smoothstep(0.25, 0.55, heat));
    col = mix(col, yellow, smoothstep(0.55, 0.80, heat));
    col = mix(col, white, smoothstep(0.85, 1.00, heat));

    float a = smoothstep(0.0, 0.18, t) * uOpacity;
    gl_FragColor = vec4(col, a);
  }
`

const FLASH_FRAGMENT = `
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float r = length((vUv - 0.5) * 2.0);
    float f = pow(max(0.0, 1.0 - r), 2.2) * uOpacity;
    gl_FragColor = vec4(vec3(1.0, 0.97, 0.88), f);
  }
`

const SMOKE_FRAGMENT = `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uSeed;
  uniform float uHeat;
  varying vec2 vUv;
  ${NOISE_GLSL}
  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    vec2 q = p + vec2(uSeed, uSeed * 0.61);
    float n = fbm(q * 2.1 + vec2(uTime * 0.25, -uTime * 0.35));
    float r = length(p * vec2(1.0, 0.85));
    float d = r + (n - 0.5) * 0.9;
    float a = smoothstep(1.0, 0.25, d) * uOpacity * 0.5;
    vec3 smoke = vec3(0.20, 0.165, 0.14) * (0.6 + n * 0.6);
    vec3 glow = vec3(0.9, 0.38, 0.10) * uHeat * exp(-r * 2.6) * (1.0 - n * 0.4);
    gl_FragColor = vec4(smoke + glow, a);
  }
`

const SPARK_VERTEX = `
  attribute float aSize;
  attribute vec3 aColor;
  uniform float uPixel;
  varying vec3 vColor;
  void main() {
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixel / max(-mv.z, 0.001);
    gl_Position = projectionMatrix * mv;
  }
`

const SPARK_FRAGMENT = `
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor * a, 1.0);
  }
`

const hash = (n: number) => {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453
  return s - Math.floor(s)
}

/* ----------------------------- Flight ------------------------------ */

function createFlightPath(
  width: number,
  height: number,
  target: THREE.Vector3,
) {
  const points = [
    new THREE.Vector3(width * 0.30, height * 0.72, 0),
    new THREE.Vector3(width * 0.30, height * 0.48, 0),
    new THREE.Vector3(width * 0.30, height * 0.18, 0),

    new THREE.Vector3(width * 0.30, -height * 0.16, 0),
    new THREE.Vector3(width * 0.27, -height * 0.36, 0),

    new THREE.Vector3(width * 0.23, -height * 0.46, 0),
    new THREE.Vector3(width * 0.12, -height * 0.49, 0),
    new THREE.Vector3(-width * 0.05, -height * 0.46, 0),
    new THREE.Vector3(-width * 0.23, -height * 0.40, 0),

    new THREE.Vector3(-width * 0.34, -height * 0.31, 0),
    new THREE.Vector3(-width * 0.35, -height * 0.16, 0),
    new THREE.Vector3(-width * 0.35, height * 0.03, 0),
    new THREE.Vector3(-width * 0.35, height * 0.22, 0),

    new THREE.Vector3(-width * 0.37, height * 0.38, 0),
    new THREE.Vector3(-width * 0.43, height * 0.47, 0),
    new THREE.Vector3(-width * 0.50, height * 0.50, 0),
    target.clone(),
  ]

  return new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5)
}

/**
 * Fixed correction that maps the model's own nose/roof axes onto the
 * standard basis. Computed once; never changes during flight.
 */
function buildModelAlignment(): THREE.Matrix4 {
  const side = new THREE.Vector3()
    .crossVectors(MODEL_ROOF_AXIS, MODEL_NOSE_AXIS)
    .normalize()
  const modelBasis = new THREE.Matrix4().makeBasis(
    side,
    MODEL_ROOF_AXIS.clone().normalize(),
    MODEL_NOSE_AXIS.clone().normalize(),
  )
  return modelBasis.invert()
}

/* ---------------------------- Explosion ---------------------------- */

function Explosion({ impactTime, position }: ExplosionProps) {
  const { gl } = useThree()

  const group = useRef<THREE.Group>(null!)
  const flashRef = useRef<THREE.Mesh>(null!)
  const fireRef = useRef<THREE.Mesh>(null!)
  const ringRef = useRef<THREE.Mesh>(null!)
  const light = useRef<THREE.PointLight>(null!)
  const smokeRefs = useRef<(THREE.Mesh | null)[]>([])
  const debrisRefs = useRef<(THREE.Mesh | null)[]>([])
  const spawned = useRef(false)

  const sim = useMemo(
    () => ({
      sparkPos: new Float32Array(SPARK_COUNT * 3),
      sparkVel: new Float32Array(SPARK_COUNT * 3),
      sparkAge: new Float32Array(SPARK_COUNT),
      sparkLife: new Float32Array(SPARK_COUNT),
      sparkDrag: new Float32Array(SPARK_COUNT),
      sparkGravity: new Float32Array(SPARK_COUNT),
      sparkSize: new Float32Array(SPARK_COUNT),

      debrisPos: new Float32Array(DEBRIS_COUNT * 3),
      debrisVel: new Float32Array(DEBRIS_COUNT * 3),
      debrisAge: new Float32Array(DEBRIS_COUNT),
      debrisLife: new Float32Array(DEBRIS_COUNT),
      debrisDrag: new Float32Array(DEBRIS_COUNT),
      debrisGravity: new Float32Array(DEBRIS_COUNT),
      debrisSpin: new Float32Array(DEBRIS_COUNT),
      debrisScale: new Float32Array(DEBRIS_COUNT),
      debrisAxis: Array.from(
        { length: DEBRIS_COUNT },
        () => new THREE.Vector3(0, 0, 1),
      ),
      debrisQuat: Array.from(
        { length: DEBRIS_COUNT },
        () => new THREE.Quaternion(),
      ),
    }),
    [],
  )

  const scratch = useMemo(
    () => ({
      dq: new THREE.Quaternion(),
      tmpColor: new THREE.Color(),
    }),
    [],
  )

  /* Geometry and materials (created once, disposed on unmount) */

  const planeGeometry = useMemo(
    () => new THREE.PlaneGeometry(2.6, 2.6),
    [],
  )

  const flashMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uOpacity: { value: 0 } },
        vertexShader: PLANE_VERTEX,
        fragmentShader: FLASH_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )

  const fireMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uRadius: { value: 0.2 },
          uOpacity: { value: 0 },
          uSeed: { value: 1.3 },
        },
        vertexShader: PLANE_VERTEX,
        fragmentShader: FIRE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )

  const smokeMaterials = useMemo(
    () =>
      Array.from(
        { length: SMOKE_COUNT },
        (_, i) =>
          new THREE.ShaderMaterial({
            uniforms: {
              uTime: { value: 0 },
              uOpacity: { value: 0 },
              uSeed: { value: i * 3.7 + 0.5 },
              uHeat: { value: 0 },
            },
            vertexShader: PLANE_VERTEX,
            fragmentShader: SMOKE_FRAGMENT,
            transparent: true,
            depthWrite: false,
          }),
      ),
    [],
  )

  const ringGeometry = useMemo(
    () => new THREE.RingGeometry(0.9, 1, 128),
    [],
  )

  const ringMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffc98a',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  )

  const sparkGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(sim.sparkPos, 3),
    )
    geometry.setAttribute(
      'aColor',
      new THREE.BufferAttribute(new Float32Array(SPARK_COUNT * 3), 3),
    )
    geometry.setAttribute(
      'aSize',
      new THREE.BufferAttribute(new Float32Array(SPARK_COUNT), 1),
    )
    return geometry
  }, [sim])

  const sparkMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uPixel: { value: 110 * gl.getPixelRatio() } },
        vertexShader: SPARK_VERTEX,
        fragmentShader: SPARK_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [gl],
  )

  const debrisGeometry = useMemo(
    () => new THREE.BoxGeometry(0.09, 0.035, 0.05),
    [],
  )

  const debrisMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#ffa548' }),
    [],
  )

  useEffect(() => {
    return () => {
      planeGeometry.dispose()
      flashMaterial.dispose()
      fireMaterial.dispose()
      smokeMaterials.forEach((m) => m.dispose())
      ringGeometry.dispose()
      ringMaterial.dispose()
      sparkGeometry.dispose()
      sparkMaterial.dispose()
      debrisGeometry.dispose()
      debrisMaterial.dispose()
    }
  }, [
    planeGeometry,
    flashMaterial,
    fireMaterial,
    smokeMaterials,
    ringGeometry,
    ringMaterial,
    sparkGeometry,
    sparkMaterial,
    debrisGeometry,
    debrisMaterial,
  ])

  /* Particle spawn: deterministic per index, so the burst is varied but repeatable */

  const spawnParticles = () => {
    for (let i = 0; i < SPARK_COUNT; i++) {
      const r1 = hash(i * 1.31 + 1)
      const r2 = hash(i * 2.17 + 2)
      const r3 = hash(i * 3.91 + 3)
      const r4 = hash(i * 5.53 + 4)
      const r5 = hash(i * 7.7 + 5)

      const theta = r1 * Math.PI * 2
      const speed = 1.0 + r2 * r2 * 3.8
      const lift = 0.2 + r3 * 0.6
      const v = i * 3

      sim.sparkPos[v] = 0
      sim.sparkPos[v + 1] = 0
      sim.sparkPos[v + 2] = 0
      sim.sparkVel[v] = Math.cos(theta) * speed
      sim.sparkVel[v + 1] = Math.sin(theta) * speed * 0.7 + speed * lift
      sim.sparkVel[v + 2] = (r4 - 0.5) * speed * 0.9
      sim.sparkAge[i] = 0
      sim.sparkLife[i] = 0.45 + r5 * 1.7
      sim.sparkDrag[i] = 1.1 + r4 * 2.4
      sim.sparkGravity[i] = 0.7 + r2 * 1.3
      sim.sparkSize[i] = 2.0 + r3 * 3.4
    }

    for (let j = 0; j < DEBRIS_COUNT; j++) {
      const r1 = hash(j * 4.11 + 20)
      const r2 = hash(j * 6.03 + 21)
      const r3 = hash(j * 8.37 + 22)
      const r4 = hash(j * 9.91 + 23)

      const theta = r1 * Math.PI * 2
      const speed = 0.6 + r2 * 2.2
      const v = j * 3

      sim.debrisPos[v] = 0
      sim.debrisPos[v + 1] = 0
      sim.debrisPos[v + 2] = 0
      sim.debrisVel[v] = Math.cos(theta) * speed
      sim.debrisVel[v + 1] = Math.sin(theta) * speed * 0.6 + speed * 0.35
      sim.debrisVel[v + 2] = (r3 - 0.5) * speed * 0.8
      sim.debrisAge[j] = 0
      sim.debrisLife[j] = 1.2 + r4 * 1.2
      sim.debrisDrag[j] = 0.4 + r3 * 0.8
      sim.debrisGravity[j] = 1.0
      sim.debrisSpin[j] = 4 + r4 * 10
      sim.debrisScale[j] = 0.7 + r2 * 1.2
      sim.debrisAxis[j]
        .set(r1 - 0.5, r2 - 0.5, r3 - 0.5)
        .normalize()
      sim.debrisQuat[j].identity()
    }
  }

  useFrame(({ clock }, delta) => {
    if (impactTime.current < 0) return

    const age = clock.elapsedTime - impactTime.current

    if (age < 0 || age > EXPLOSION_DURATION) {
      group.current.visible = false
      return
    }

    group.current.visible = true

    const dt = Math.min(delta, 0.05)
    const p = age / EXPLOSION_DURATION

    if (!spawned.current) {
      spawnParticles()
      spawned.current = true
    }

    /* Stage 1: impact flash (0 to ~0.16 s) */
    const flashAlpha = Math.max(0, 1 - age / 0.16)
    flashRef.current.scale.setScalar(1 + age * 4)
    flashMaterial.uniforms.uOpacity.value = flashAlpha

    /* Stage 2 and 3: expanding fireball, sustained then dissipating */
    const grow = 1 - Math.pow(1 - Math.min(age / 0.7, 1), 3)
    const wobble = 1 + Math.sin(age * 14) * 0.05
    const fireRadius = (0.2 + 0.7 * grow) * wobble
    const fireAlpha =
      age < 0.12
        ? 1
        : Math.pow(Math.max(0, 1 - (age - 0.12) / 1.9), 1.4)

    fireMaterial.uniforms.uTime.value = age
    fireMaterial.uniforms.uRadius.value = Math.min(fireRadius, 0.92)
    fireMaterial.uniforms.uOpacity.value = fireAlpha

    /* Shockwave ring: thin, quick, fades */
    const ringT = Math.max(0, age - 0.04)
    const rs = Math.min(ringT / 0.9, 1)
    ringRef.current.scale.setScalar(0.3 + 5.5 * (1 - Math.pow(1 - rs, 3)))
    ringMaterial.opacity =
      ringT > 0 ? Math.pow(1 - rs, 2) * 0.75 : 0

    /* Light: brief intense burst, then a soft afterglow */
    light.current.intensity =
      110 * Math.max(0, 1 - age / 0.22) + 22 * Math.exp(-age * 1.4)
    light.current.distance = 12 + p * 8

    /* Smoke puffs: staggered, rising, drifting, fading */
    for (let i = 0; i < SMOKE_COUNT; i++) {
      const mesh = smokeRefs.current[i]
      if (!mesh) continue

      const delay = 0.18 + i * 0.06
      const la = age - delay

      if (la <= 0) {
        mesh.visible = false
        continue
      }

      mesh.visible = true
      const life = Math.min(la / 2.6, 1)
      mesh.position.set(
        Math.cos(i * 2.4) * 0.5 * (0.4 + life),
        Math.sin(i * 2.4) * 0.35 + 0.2 + la * 0.45,
        -0.1,
      )
      mesh.scale.setScalar(0.9 + la * 0.9)

      const mat = smokeMaterials[i]
      mat.uniforms.uTime.value = la
      mat.uniforms.uOpacity.value =
        Math.min(la * 1.5, 1) * Math.max(0, 1 - life)
      mat.uniforms.uHeat.value = Math.max(0, 1 - la / 1.2)
    }

    /* Sparks: CPU-integrated with drag, gravity and per-particle lifetime */
    const sparkPosAttr = sparkGeometry.getAttribute(
      'position',
    ) as THREE.BufferAttribute
    const colorAttr = sparkGeometry.getAttribute(
      'aColor',
    ) as THREE.BufferAttribute
    const sizeAttr = sparkGeometry.getAttribute(
      'aSize',
    ) as THREE.BufferAttribute

    for (let i = 0; i < SPARK_COUNT; i++) {
      const v = i * 3
      const life = sim.sparkLife[i]

      if (sim.sparkAge[i] < life) {
        sim.sparkAge[i] += dt
        const k = Math.exp(-sim.sparkDrag[i] * dt)
        sim.sparkVel[v] *= k
        sim.sparkVel[v + 1] =
          sim.sparkVel[v + 1] * k - sim.sparkGravity[i] * dt
        sim.sparkVel[v + 2] *= k
        sim.sparkPos[v] += sim.sparkVel[v] * dt
        sim.sparkPos[v + 1] += sim.sparkVel[v + 1] * dt
        sim.sparkPos[v + 2] += sim.sparkVel[v + 2] * dt
      }

      const a = sim.sparkAge[i]
      const t = Math.min(a / life, 1)

      if (t < 1) {
        // White-yellow -> orange -> deep red as the spark cools
        let r = 1
        let g: number
        let b: number
        if (t < 0.3) {
          const k1 = t / 0.3
          g = 0.95 - (0.95 - 0.42) * k1
          b = 0.7 - (0.7 - 0.08) * k1
        } else {
          const k2 = (t - 0.3) / 0.7
          r = 1 - (1 - 0.55) * k2
          g = 0.42 - (0.42 - 0.07) * k2
          b = 0.08 - (0.08 - 0.02) * k2
        }
        const fade = Math.pow(1 - t, 1.5)
        const flare = 1 + 2.5 * Math.max(0, 1 - a / 0.12)

        colorAttr.setXYZ(i, r * fade * flare, g * fade * flare, b * fade * flare)
        sizeAttr.setX(i, sim.sparkSize[i] * (0.5 + 0.5 * (1 - t)))
      } else {
        colorAttr.setXYZ(i, 0, 0, 0)
        sizeAttr.setX(i, 0)
      }
    }

    sparkPosAttr.needsUpdate = true
    colorAttr.needsUpdate = true
    sizeAttr.needsUpdate = true

    /* Debris: tumbling fragments with drag and gravity */
    for (let j = 0; j < DEBRIS_COUNT; j++) {
      const mesh = debrisRefs.current[j]
      if (!mesh) continue

      const v = j * 3
      const life = sim.debrisLife[j]

      if (sim.debrisAge[j] < life) {
        sim.debrisAge[j] += dt
        const k = Math.exp(-sim.debrisDrag[j] * dt)
        sim.debrisVel[v] *= k
        sim.debrisVel[v + 1] =
          sim.debrisVel[v + 1] * k - sim.debrisGravity[j] * dt
        sim.debrisVel[v + 2] *= k
        sim.debrisPos[v] += sim.debrisVel[v] * dt
        sim.debrisPos[v + 1] += sim.debrisVel[v + 1] * dt
        sim.debrisPos[v + 2] += sim.debrisVel[v + 2] * dt

        scratch.dq.setFromAxisAngle(
          sim.debrisAxis[j],
          sim.debrisSpin[j] * dt,
        )
        sim.debrisQuat[j].premultiply(scratch.dq)
      }

      const t = Math.min(sim.debrisAge[j] / life, 1)
      mesh.visible = t < 1
      mesh.position.set(
        sim.debrisPos[v],
        sim.debrisPos[v + 1],
        sim.debrisPos[v + 2],
      )
      mesh.quaternion.copy(sim.debrisQuat[j])
      mesh.scale.setScalar(sim.debrisScale[j] * (1 - t * 0.6))
    }
  })

  return (
    <group ref={group} position={position} visible={false}>
      <mesh
        ref={flashRef}
        geometry={planeGeometry}
        material={flashMaterial}
        renderOrder={5}
      />

      <mesh
        ref={fireRef}
        geometry={planeGeometry}
        material={fireMaterial}
        renderOrder={4}
      />

      {smokeMaterials.map((mat, i) => (
        <mesh
          key={`smoke-${i}`}
          ref={(el) => {
            smokeRefs.current[i] = el
          }}
          geometry={planeGeometry}
          material={mat}
          visible={false}
          renderOrder={1}
        />
      ))}

      <mesh
        ref={ringRef}
        geometry={ringGeometry}
        material={ringMaterial}
        renderOrder={3}
      />

      <points
        geometry={sparkGeometry}
        material={sparkMaterial}
        frustumCulled={false}
        renderOrder={6}
      />

      {Array.from({ length: DEBRIS_COUNT }, (_, j) => (
        <mesh
          key={`debris-${j}`}
          ref={(el) => {
            debrisRefs.current[j] = el
          }}
          geometry={debrisGeometry}
          material={debrisMaterial}
          visible={false}
        />
      ))}

      <pointLight
        ref={light}
        color="#ff7a2e"
        intensity={0}
        distance={12}
        decay={2}
      />
    </group>
  )
}

/* ---------------------------- Spacecraft ---------------------------- */

function SpacecraftModel({ targetRef }: FlightProps) {
  const ship = useRef<THREE.Group>(null!)
  const startTime = useRef<number | null>(null)
  const impactTime = useRef(-1)
  const oriented = useRef(false)
  const prevHeading = useRef(0)
  const bank = useRef(0)

  const { scene } = useGLTF('/models/spaceship.glb')
  const { viewport, size } = useThree()

  // Clone so the cached GLTF is never mutated, and centre the model
  // so the flight point is its middle.
  const model = useMemo(() => {
    const clone = scene.clone(true)
    const box = new THREE.Box3().setFromObject(clone)
    const center = box.getCenter(new THREE.Vector3())
    clone.position.copy(center).negate()
    return clone
  }, [scene])

  const modelAlignment = useMemo(() => buildModelAlignment(), [])

  const helpers = useMemo(
    () => ({
      tangent: new THREE.Vector3(),
      forward: new THREE.Vector3(),
      up: new THREE.Vector3(),
      right: new THREE.Vector3(),
      basis: new THREE.Matrix4(),
      target: new THREE.Quaternion(),
    }),
    [],
  )

  const targetPosition = useMemo(() => {
    const rect = targetRef.current?.getBoundingClientRect()

    if (!rect) {
      return new THREE.Vector3(
        -viewport.width * 0.42,
        viewport.height * 0.43,
        0,
      )
    }

    return new THREE.Vector3(
      ((rect.left + rect.width / 2) / size.width - 0.5) *
        viewport.width,
      (0.5 - (rect.top + rect.height / 2) / size.height) *
        viewport.height,
      0,
    )
  }, [
    targetRef,
    viewport.width,
    viewport.height,
    size.width,
    size.height,
  ])

  const flightPath = useMemo(
    () =>
      createFlightPath(
        viewport.width,
        viewport.height,
        targetPosition,
      ),
    [viewport.width, viewport.height, targetPosition],
  )

  const impactPosition = useMemo(
    () => flightPath.getPointAt(1),
    [flightPath],
  )

  useFrame(({ clock }, delta) => {
    if (startTime.current === null) {
      startTime.current = clock.elapsedTime
    }

    const elapsed = clock.elapsedTime - startTime.current
    const progress = Math.min(elapsed / FLIGHT_DURATION, 1)

    if (progress < 1) {
      const { tangent, forward, up, right, basis, target } = helpers

      flightPath.getPointAt(progress, ship.current.position)
      flightPath.getTangentAt(progress, tangent)

      // Flight is in the XY plane, so the forward direction is flat.
      forward.set(tangent.x, tangent.y, 0)
      if (forward.lengthSq() < 1e-8) forward.set(1, 0, 0)
      forward.normalize()

      // Turn rate drives a gentle bank into each curve.
      const heading = Math.atan2(forward.y, forward.x)
      let dh = heading - prevHeading.current
      dh = Math.atan2(Math.sin(dh), Math.cos(dh))
      prevHeading.current = heading
      const turnRate = delta > 0 ? dh / delta : 0

      const bankTarget = THREE.MathUtils.clamp(
        turnRate * BANK_GAIN,
        -BANK_LIMIT,
        BANK_LIMIT,
      )
      bank.current = THREE.MathUtils.damp(
        bank.current,
        bankTarget,
        BANK_RESPONSE,
        delta,
      )

      // Roof faces the viewer, rolled slightly about the forward axis.
      up.copy(WORLD_ROOF).applyAxisAngle(forward, bank.current)
      right.crossVectors(up, forward).normalize()

      // Basis: model forward/up/right -> world, then the fixed model correction.
      basis.makeBasis(right, up, forward)
      basis.multiply(modelAlignment)
      target.setFromRotationMatrix(basis)

      if (!oriented.current) {
        ship.current.quaternion.copy(target)
        oriented.current = true
      } else {
        ship.current.quaternion.slerp(
          target,
          1 - Math.exp(-ORIENT_RESPONSE * delta),
        )
      }

      ship.current.visible = true
    } else {
      ship.current.visible = false

      if (impactTime.current < 0) {
        impactTime.current = startTime.current + FLIGHT_DURATION
      }
    }
  })

  return (
    <>
      <group ref={ship} scale={1.1}>
        <primitive object={model} />
      </group>

      <Explosion
        impactTime={impactTime}
        position={impactPosition}
      />
    </>
  )
}

export default function Spacecraft({ targetRef }: SpacecraftProps) {
  return (
    <div className="spacecraft-container">
      <Canvas
        camera={{ position: [0, 0, 10], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        }}
      >
        <ambientLight intensity={1.3} />

        <directionalLight
          position={[4, 5, 6]}
          intensity={2.8}
        />

        <pointLight
          position={[-2, 0, 2]}
          color="#ff1744"
          intensity={3}
        />

        <Suspense fallback={null}>
          <SpacecraftModel targetRef={targetRef} />
        </Suspense>
      </Canvas>
    </div>
  )
}

useGLTF.preload('/models/spaceship.glb')