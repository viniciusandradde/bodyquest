import {
  BODY, sphereMesh, ellipsoidMesh, capsuleMesh, torusMesh, coneMesh, place, group,
} from './helpers.js'

const BONE = '#ece6d8'

// Rib stack: [y, ring radius]. Widest near the middle of the chest.
const RIBS = [
  [1.38, 0.100],
  [1.345, 0.122],
  [1.31, 0.142],
  [1.275, 0.155],
  [1.24, 0.160],
  [1.205, 0.157],
  [1.17, 0.147],
  [1.13, 0.130],
]

export default {
  id: 'skeletal',
  name: 'Skeletal System',
  tagline: '206 bones: the frame everything else hangs on',
  color: '#d9d4c5',
  order: 1,
  parts: [
    {
      id: 'skull',
      name: 'Skull',
      build() {
        const cranium = sphereMesh(0.10, BONE)
        cranium.scale.set(1, 1.08, 1.12)
        place(cranium, BODY.head.x, BODY.head.y, BODY.head.z)
        const jaw = ellipsoidMesh(0.05, 0.03, 0.055, BONE)
        place(jaw, 0, 1.51, 0.03)
        return group(cranium, jaw)
      },
      info: {
        function: 'The skull is a rigid case that protects the brain and gives the face its shape. It houses the eyes, ears, and nasal passages, and anchors the muscles you use to chew and make expressions. Only the lower jaw moves freely; the rest is locked together.',
        facts: [
          'An adult skull is made of 22 bones, most of them fused at rigid joints called sutures.',
          'The mandible, the lower jaw, is the only large skull bone that moves freely.',
          'Babies are born with soft gaps between skull bones called fontanelles, which let the head flex during birth.',
        ],
        bioengineering: 'Surgeons repair skull defects with patient-specific implants, 3D printed in titanium or PEEK plastic directly from the patient CT scan. The skull is also a mounting point for devices: bone-anchored hearing aids and cochlear implant housings are fixed into skull bone, which fuses with titanium in a process called osseointegration.',
      },
      quiz: [
        {
          question: 'Which skull bone can move freely?',
          choices: ['The frontal bone', 'The mandible (lower jaw)', 'The parietal bone', 'The occipital bone'],
          answer: 1,
          explain: 'The mandible hinges at the jaw joint; the other skull bones are fused together at sutures.',
        },
        {
          question: 'What are the rigid joints between most adult skull bones called?',
          choices: ['Tendons', 'Fontanelles', 'Sutures', 'Cartilage discs'],
          answer: 2,
          explain: 'Sutures are the interlocking fibrous joints that fuse the skull bones together; fontanelles are the soft gaps in infants before fusion.',
        },
      ],
    },
    {
      id: 'spine',
      name: 'Spine',
      build() {
        const parts = []
        const count = 18
        for (let i = 0; i < count; i++) {
          const t = i / (count - 1)
          const y = BODY.spineBottomY + t * (BODY.spineTopY - BODY.spineBottomY)
          const z = -0.05 - 0.02 * Math.sin(Math.PI * t)
          const vertebra = ellipsoidMesh(0.024, 0.008, 0.024, BONE, {
            widthSegments: 14,
            heightSegments: 10,
          })
          place(vertebra, 0, y, z)
          parts.push(vertebra)
        }
        const sacrum = coneMesh(0.035, 0.06, BONE)
        place(sacrum, 0, 0.92, -0.05, { x: Math.PI })
        parts.push(sacrum)
        return group(...parts)
      },
      info: {
        function: 'The spine is a stack of small bones that holds up your head and trunk while still letting you bend and twist. Each vertebra has a hole in it, and stacked together they form a bony canal that protects the spinal cord. Cartilage discs between the vertebrae work as shock absorbers.',
        facts: [
          'The spine has 7 cervical, 12 thoracic, and 5 lumbar vertebrae, plus the fused sacrum and coccyx below them.',
          'Intervertebral discs of cartilage sit between the vertebrae and cushion every step you take.',
          'Almost all mammals, from mice to giraffes, have exactly 7 neck vertebrae.',
        ],
        bioengineering: 'Worn-out discs can be replaced with artificial disc implants, or vertebrae can be locked together with titanium screws and rods in spinal fusion. The spinal cord inside makes this region a hotspot for neural engineering: implanted spinal cord stimulators treat chronic pain, and research electrode arrays have restored stepping movement after paralysis.',
      },
      quiz: [
        {
          question: 'What runs through the canal formed by the stacked vertebrae?',
          choices: ['The aorta', 'The esophagus', 'The spinal cord', 'The windpipe'],
          answer: 2,
          explain: 'The vertebral holes line up into a canal that surrounds and protects the spinal cord.',
        },
        {
          question: 'How many vertebrae are in the human neck?',
          choices: ['5', '7', '10', '12'],
          answer: 1,
          explain: 'Humans have 7 cervical vertebrae, the same number as almost all other mammals.',
        },
      ],
    },
    {
      id: 'ribcage',
      name: 'Ribcage',
      build() {
        const parts = []
        const arc = 3.4
        for (const [y, R] of RIBS) {
          const rib = torusMesh(R, 0.007, BONE, arc, {
            tubularSegments: 40,
            radialSegments: 8,
          })
          // Spin the arc in its own plane so the gap ends up centered on +y,
          // which becomes world +z (the front) after the x rotation below.
          rib.geometry.rotateZ(-Math.PI / 2 - arc / 2)
          rib.scale.set(1, 0.72, 1)
          place(rib, 0, y, -0.01, { x: Math.PI / 2 })
          parts.push(rib)
        }
        const sternum = capsuleMesh(
          { x: 0, y: 1.20, z: 0.105 },
          { x: 0, y: 1.34, z: 0.095 },
          0.012,
          BONE,
        )
        parts.push(sternum)
        return group(...parts)
      },
      info: {
        function: 'The ribcage is a flexible bony cage that shields the heart and lungs. It is not rigid: the ribs swing up and outward when you inhale, expanding the chest and helping pull air into the lungs. It also anchors the muscles of breathing and posture.',
        facts: [
          'Humans typically have 12 pairs of ribs, 24 ribs in total.',
          'The top 7 pairs connect to the sternum through cartilage and are called true ribs.',
          'The lowest 2 pairs attach only to the spine and are called floating ribs.',
        ],
        bioengineering: 'After tumor surgery removes part of the chest wall, patients have received 3D-printed titanium sternum and rib implants custom built from their CT scans. Designing these is a classic bioengineering problem: the implant must be stiff enough to protect the heart yet flexible enough to move with every breath.',
      },
      quiz: [
        {
          question: 'How many pairs of ribs do humans typically have?',
          choices: ['8', '10', '12', '16'],
          answer: 2,
          explain: 'The typical human ribcage has 12 pairs of ribs, so 24 ribs in total.',
        },
        {
          question: 'Why are the lowest two rib pairs called floating ribs?',
          choices: [
            'They move the most during breathing',
            'They attach to the spine but not to the sternum',
            'They are not attached to any other bone',
            'They are made entirely of cartilage',
          ],
          answer: 1,
          explain: 'Floating ribs anchor to the vertebrae at the back but have no connection to the sternum at the front.',
        },
      ],
    },
    {
      id: 'pelvis',
      name: 'Pelvis',
      build() {
        const ring = torusMesh(0.12, 0.025, BONE)
        ring.scale.set(1, 0.8, 1) // local y maps to world z after the x rotation
        place(ring, 0, 0.93, -0.01, { x: Math.PI / 2 })
        const wingL = ellipsoidMesh(0.05, 0.07, 0.03, BONE)
        place(wingL, 0.11, 0.97, -0.03)
        const wingR = ellipsoidMesh(0.05, 0.07, 0.03, BONE)
        place(wingR, -0.11, 0.97, -0.03)
        return group(ring, wingL, wingR)
      },
      info: {
        function: 'The pelvis is the bony ring that connects the spine to the legs. Every time you stand or walk, it transfers the weight of your upper body into your thigh bones. Its bowl shape also supports the bladder and intestines and anchors the powerful hip muscles.',
        facts: [
          'Each hip bone starts as 3 separate bones, the ilium, ischium, and pubis, which fuse together during adolescence.',
          'The hip socket, called the acetabulum, forms exactly where those 3 bones meet.',
          'The female pelvis is typically wider and shallower than the male pelvis, which makes childbirth possible.',
        ],
        bioengineering: 'Total hip replacement is one of the most successful implants in medicine: a metal cup lines the pelvic socket and pairs with a ceramic or polished metal ball on the femur. For patients who lose pelvic bone to cancer, engineers now design one-off 3D-printed titanium implants that bolt into the remaining bone and recreate the hip socket.',
      },
      quiz: [
        {
          question: 'What is the main mechanical job of the pelvis?',
          choices: [
            'Pumping blood to the legs',
            'Transferring upper-body weight into the legs',
            'Producing red blood cells for the brain',
            'Protecting the lungs',
          ],
          answer: 1,
          explain: 'The pelvis is the load-bearing link that routes the weight of the trunk into the thigh bones when you stand and walk.',
        },
        {
          question: 'The hip socket forms where which three bones meet?',
          choices: [
            'Femur, tibia, and fibula',
            'Sacrum, coccyx, and lumbar spine',
            'Radius, ulna, and humerus',
            'Ilium, ischium, and pubis',
          ],
          answer: 3,
          explain: 'The acetabulum sits at the junction of the ilium, ischium, and pubis, which fuse into one hip bone.',
        },
      ],
    },
    {
      id: 'arm-bones',
      name: 'Arm Bones',
      build() {
        const parts = []
        for (const s of [1, -1]) {
          const shoulder = s > 0 ? BODY.shoulderL : BODY.shoulderR
          const elbow = s > 0 ? BODY.elbowL : BODY.elbowR
          const wrist = s > 0 ? BODY.wristL : BODY.wristR
          // Humerus
          parts.push(capsuleMesh(shoulder, elbow, 0.016, BONE))
          // Radius and ulna, slightly split in z
          parts.push(capsuleMesh(
            { x: elbow.x, y: elbow.y, z: elbow.z + 0.008 },
            { x: wrist.x, y: wrist.y, z: wrist.z + 0.008 },
            0.009,
            BONE,
          ))
          parts.push(capsuleMesh(
            { x: elbow.x, y: elbow.y, z: elbow.z - 0.008 },
            { x: wrist.x, y: wrist.y, z: wrist.z - 0.008 },
            0.009,
            BONE,
          ))
          // Hand
          const hand = ellipsoidMesh(0.03, 0.05, 0.02, BONE)
          place(hand, s * 0.26, 0.81, 0.05)
          parts.push(hand)
        }
        return group(...parts)
      },
      info: {
        function: 'The arm bones are a chain of levers that let you reach, lift, and rotate your hand. The humerus runs from shoulder to elbow, then the radius and ulna run side by side to the wrist. Because the radius can roll around the ulna, you can flip your palm up or down without moving your shoulder.',
        facts: [
          'The forearm has two bones, the radius and the ulna, which cross over each other when you turn your palm down.',
          'Each human hand contains 27 bones.',
          'Hitting your funny bone is actually compressing the ulnar nerve where it passes the elbow, not striking a bone.',
        ],
        bioengineering: 'Modern prosthetic arms are myoelectric: sensors on the remaining limb read electrical signals from muscles and translate them into motor commands for the hand. Some prostheses now anchor directly into the arm bone through osseointegration, where titanium fuses with living bone, instead of using a strap-on socket.',
      },
      quiz: [
        {
          question: 'Which two bones make up the forearm?',
          choices: [
            'Radius and ulna',
            'Tibia and fibula',
            'Humerus and clavicle',
            'Carpals and tarsals',
          ],
          answer: 0,
          explain: 'The radius and ulna run in parallel from the elbow to the wrist.',
        },
        {
          question: 'What movement lets you turn your palm to face up or down?',
          choices: [
            'The humerus bending at its midpoint',
            'The wrist bones fusing and unfusing',
            'The radius rotating around the ulna',
            'The elbow sliding sideways',
          ],
          answer: 2,
          explain: 'The radius pivots around the ulna, rotating the forearm and flipping the palm.',
        },
      ],
    },
    {
      id: 'leg-bones',
      name: 'Leg Bones',
      build() {
        const parts = []
        for (const s of [1, -1]) {
          const hip = s > 0 ? BODY.hipL : BODY.hipR
          const knee = s > 0 ? BODY.kneeL : BODY.kneeR
          const ankle = s > 0 ? BODY.ankleL : BODY.ankleR
          // Femur
          parts.push(capsuleMesh(hip, knee, 0.02, BONE))
          // Tibia
          parts.push(capsuleMesh(knee, ankle, 0.016, BONE))
          // Fibula, thinner and offset toward the outside of the leg
          parts.push(capsuleMesh(
            { x: knee.x + s * 0.02, y: knee.y, z: knee.z },
            { x: ankle.x + s * 0.02, y: ankle.y, z: ankle.z },
            0.008,
            BONE,
          ))
          // Kneecap
          const patella = sphereMesh(0.018, BONE)
          place(patella, knee.x, knee.y, knee.z + 0.035)
          parts.push(patella)
          // Foot
          const foot = ellipsoidMesh(0.035, 0.018, 0.09, BONE)
          place(foot, s * 0.105, 0.04, 0.07)
          parts.push(foot)
        }
        return group(...parts)
      },
      info: {
        function: 'The leg bones carry your entire body weight and work as levers for walking, running, and jumping. The femur spans hip to knee, then the tibia takes most of the load down to the ankle while the slimmer fibula stabilizes it from the side. The kneecap shields the knee joint and gives the thigh muscles better leverage.',
        facts: [
          'The femur is the longest and strongest bone in the human body.',
          'Below the knee, the tibia carries most of the body weight while the fibula bears very little.',
          'Each foot contains 26 bones.',
        ],
        bioengineering: 'Knee replacement implants resurface the ends of the femur and tibia with metal and plastic, and they are among the most common implants in the world. For amputees, carbon fiber running blades act like springs that store and return energy with each stride, and osseointegrated leg prostheses anchor straight into the femur so no socket is needed.',
      },
      quiz: [
        {
          question: 'Which is the longest and strongest bone in the human body?',
          choices: ['The tibia', 'The humerus', 'The femur', 'The pelvis'],
          answer: 2,
          explain: 'The femur, the thigh bone, is both the longest and the strongest bone in the body.',
        },
        {
          question: 'What does the kneecap do?',
          choices: [
            'It connects the femur directly to the pelvis',
            'It protects the knee joint and improves thigh-muscle leverage',
            'It carries most of the body weight below the knee',
            'It produces the fluid that lubricates the knee',
          ],
          answer: 1,
          explain: 'The patella shields the front of the knee and acts as a pulley that increases the leverage of the thigh muscles.',
        },
      ],
    },
  ],
}
