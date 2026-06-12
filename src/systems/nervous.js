import { BODY, ellipsoidMesh, tubeMesh, place, group } from './helpers.js'

// Mirror a point list across the body midline (+x is anatomical LEFT).
function mirrorX(points) {
  return points.map((p) => ({ x: -p.x, y: p.y, z: p.z }))
}

export default {
  id: 'nervous',
  name: 'Nervous System',
  tagline: "The body's electrical wiring and control center",
  color: '#9b5de5',
  order: 5,
  parts: [
    {
      id: 'cerebrum',
      name: 'Cerebrum',
      build() {
        const opts = { flatShading: true, widthSegments: 10, heightSegments: 8 }
        const left = ellipsoidMesh(0.042, 0.065, 0.085, '#c9a0a8', opts)
        place(left, BODY.brain.x + 0.022, BODY.brain.y, BODY.brain.z)
        const right = ellipsoidMesh(0.042, 0.065, 0.085, '#c9a0a8', opts)
        place(right, BODY.brain.x - 0.022, BODY.brain.y, BODY.brain.z)
        return group(left, right)
      },
      info: {
        function:
          'The cerebrum is the largest part of the brain and the seat of conscious experience. It handles thinking, language, memory, the senses, and every voluntary movement you make. Its two hemispheres are connected by a thick bundle of fibers so they can work as one.',
        facts: [
          'The brain uses about 20 percent of the body\'s energy at rest.',
          'The outer layer, the cerebral cortex, is deeply folded to pack more surface area into the skull.',
          'The left hemisphere mostly controls the right side of the body, and the right hemisphere the left.',
        ],
        bioengineering:
          'Brain-computer interfaces place electrode arrays on or in the cerebral cortex to read movement intentions, letting paralyzed people steer cursors and robotic arms with thought alone. Engineers in this field combine electrode design, signal processing, and machine learning to decode neural activity in real time.',
      },
      quiz: [
        {
          question: 'What is the cerebrum mainly responsible for?',
          choices: [
            'Conscious thought, the senses, and voluntary movement',
            'Filtering waste out of the blood',
            'Pumping cerebrospinal fluid through the body',
            'Producing red blood cells',
          ],
          answer: 0,
          explain: 'The cerebrum is the brain\'s center for thinking, sensing, and deliberate movement.',
        },
        {
          question: 'If the left hemisphere of the cerebrum is damaged, which side of the body is most affected?',
          choices: [
            'The left side',
            'The right side',
            'Both sides equally',
            'Neither side, only memory is affected',
          ],
          answer: 1,
          explain: 'Most motor pathways cross the midline, so each hemisphere controls the opposite side of the body.',
        },
      ],
    },
    {
      id: 'cerebellum',
      name: 'Cerebellum',
      build() {
        const cb = ellipsoidMesh(0.042, 0.028, 0.034, '#b58e96')
        place(cb, 0, 1.565, -0.055)
        return group(cb)
      },
      info: {
        function:
          'The cerebellum sits at the back of the brain, tucked under the cerebrum. It does not start movements, it fine-tunes them, coordinating timing, balance, and posture so that motion comes out smooth. It learns motor skills like riding a bike through constant error correction.',
        facts: [
          'Cerebellum is Latin for little brain.',
          'Despite its small size, it contains the majority of the brain\'s neurons.',
          'Damage to it causes ataxia, which is clumsy and uncoordinated movement rather than paralysis.',
        ],
        bioengineering:
          'The cerebellum\'s error-correcting control loops inspire algorithms that keep robotic prosthetic limbs and exoskeletons balanced and smooth. Wearable motion sensors are also used to quantify the tremor and coordination problems that appear when the cerebellum is damaged.',
      },
      quiz: [
        {
          question: 'What is the main job of the cerebellum?',
          choices: [
            'Coordinating movement, balance, and posture',
            'Producing hormones for growth',
            'Storing long-term memories of facts',
            'Controlling heart rate and breathing',
          ],
          answer: 0,
          explain: 'The cerebellum fine-tunes motor commands so movement stays smooth and balanced.',
        },
        {
          question: 'What happens when the cerebellum is damaged?',
          choices: [
            'Complete paralysis of the legs',
            'Loss of vision',
            'Clumsy, uncoordinated movement called ataxia',
            'Loss of the sense of smell',
          ],
          answer: 2,
          explain: 'Cerebellar damage degrades coordination, not the ability to move at all.',
        },
      ],
    },
    {
      id: 'brainstem',
      name: 'Brainstem',
      build() {
        const stem = tubeMesh(
          [
            { x: 0, y: 1.585, z: -0.025 },
            { x: 0, y: 1.545, z: -0.042 },
            { x: 0, y: BODY.spineTopY, z: -0.055 },
          ],
          0.011,
          '#d9c0c4',
        )
        return group(stem)
      },
      info: {
        function:
          'The brainstem connects the brain to the spinal cord and keeps you alive without you thinking about it. It regulates breathing, heart rate, blood pressure, and swallowing. Nearly every signal between the brain and the body passes through it.',
        facts: [
          'It has three main parts: the midbrain, the pons, and the medulla oblongata.',
          'The medulla contains the centers that control breathing and heart rate.',
          'Most motor nerve fibers cross to the opposite side in the brainstem, which is why each hemisphere controls the opposite side of the body.',
        ],
        bioengineering:
          'When disease or injury impairs the brainstem, engineered devices step in: mechanical ventilators take over breathing and pacemakers regulate heart rhythm. Auditory brainstem implants place electrodes directly on the brainstem to restore hearing for people who cannot benefit from cochlear implants.',
      },
      quiz: [
        {
          question: 'Which vital functions does the brainstem control automatically?',
          choices: [
            'Breathing, heart rate, and blood pressure',
            'Reading and writing',
            'Color vision',
            'Fine finger movements',
          ],
          answer: 0,
          explain: 'The brainstem runs life-critical functions like breathing and heart rate without conscious effort.',
        },
        {
          question: 'What are the three main parts of the brainstem?',
          choices: [
            'Cortex, thalamus, and hippocampus',
            'Midbrain, pons, and medulla oblongata',
            'Cerebrum, cerebellum, and spinal cord',
            'Frontal, parietal, and occipital lobes',
          ],
          answer: 1,
          explain: 'From top to bottom, the brainstem consists of the midbrain, the pons, and the medulla oblongata.',
        },
      ],
    },
    {
      id: 'spinal-cord',
      name: 'Spinal Cord',
      build() {
        const cord = tubeMesh(
          [
            { x: 0, y: BODY.spineTopY, z: -0.055 },
            { x: 0, y: 1.38, z: -0.062 },
            { x: 0, y: 1.2, z: -0.065 },
            { x: 0, y: 1.05, z: -0.058 },
            { x: 0, y: BODY.spineBottomY, z: -0.05 },
          ],
          0.007,
          '#e8d9a0',
        )
        return group(cord)
      },
      info: {
        function:
          'The spinal cord is the main data highway between the brain and the body, running down inside the protective vertebral column. It carries motor commands out to the muscles and sensory signals back in. It also handles fast reflexes locally, without waiting for the brain.',
        facts: [
          'The adult spinal cord is about 45 centimeters long.',
          '31 pairs of spinal nerves branch off it to serve the body.',
          'It is protected by the vertebrae and cushioned by cerebrospinal fluid.',
        ],
        bioengineering:
          'Epidural spinal cord stimulators deliver electrical pulses below an injury and have helped some paralyzed people regain stepping movements. Researchers are also developing scaffolds and stem cell therapies to bridge damaged sections of the cord, since it does not regrow on its own.',
      },
      quiz: [
        {
          question: 'When you yank your hand off a hot pan before you even feel pain, where is that reflex processed first?',
          choices: [
            'The cerebrum',
            'The cerebellum',
            'The spinal cord',
            'The heart',
          ],
          answer: 2,
          explain: 'Simple reflex arcs loop through the spinal cord, which responds before the brain gets involved.',
        },
        {
          question: 'How many pairs of spinal nerves branch from the spinal cord?',
          choices: ['12', '24', '31', '46'],
          answer: 2,
          explain: 'There are 31 pairs of spinal nerves; the 12 pairs are cranial nerves from the brain.',
        },
      ],
    },
    {
      id: 'nerves',
      name: 'Peripheral Nerves',
      build() {
        const color = '#f4d35e'
        const r = 0.0035

        // Sciatic nerve: from the lower spinal cord, through the hip,
        // down the BACK of the leg to the ankle (left side, mirrored for right).
        const sciaticPathL = [
          { x: 0.02, y: 0.97, z: -0.05 },
          { x: 0.08, y: 0.88, z: -0.01 },
          { x: BODY.kneeL.x - 0.005, y: 0.7, z: -0.01 },
          { x: BODY.kneeL.x, y: BODY.kneeL.y, z: BODY.kneeL.z - 0.02 },
          { x: BODY.ankleL.x, y: 0.28, z: -0.01 },
          { x: BODY.ankleL.x, y: BODY.ankleL.y, z: BODY.ankleL.z - 0.02 },
        ]

        // Arm nerve: from the cervical cord, through the shoulder,
        // down the arm to the wrist (left side, mirrored for right).
        const armPathL = [
          { x: 0.04, y: 1.44, z: -0.02 },
          { x: BODY.shoulderL.x, y: BODY.shoulderL.y, z: BODY.shoulderL.z },
          { x: 0.215, y: 1.28, z: 0.005 },
          { x: BODY.elbowL.x, y: BODY.elbowL.y, z: BODY.elbowL.z },
          { x: BODY.wristL.x, y: BODY.wristL.y, z: BODY.wristL.z },
        ]

        return group(
          tubeMesh(sciaticPathL, r, color),
          tubeMesh(mirrorX(sciaticPathL), r, color),
          tubeMesh(armPathL, r, color),
          tubeMesh(mirrorX(armPathL), r, color),
        )
      },
      info: {
        function:
          'Peripheral nerves are the cables that connect the spinal cord and brain to everything else: muscles, skin, and organs. They carry movement commands outward and sensory information like touch, temperature, and pain inward. Without them, the central nervous system would be a computer with no keyboard or screen.',
        facts: [
          'The sciatic nerve, running from the lower back down each leg, is the largest nerve in the body.',
          'Signals in the fastest nerve fibers travel at up to about 100 meters per second.',
          'Unlike the brain and spinal cord, injured peripheral nerves can slowly regrow, roughly a millimeter a day.',
        ],
        bioengineering:
          'Advanced prosthetic arms connect to a user\'s peripheral nerves, often by rerouting them into spare muscle, so the person can control the limb naturally and even feel touch through stimulation. Engineers also build nerve guidance conduits, small tubes that help severed nerve ends find each other and regrow.',
      },
      quiz: [
        {
          question: 'Which is the largest nerve in the human body?',
          choices: [
            'The optic nerve',
            'The sciatic nerve',
            'The vagus nerve',
            'The median nerve',
          ],
          answer: 1,
          explain: 'The sciatic nerve runs from the lower back down each leg and is the body\'s largest nerve.',
        },
        {
          question: 'How do peripheral nerves differ from the spinal cord after an injury?',
          choices: [
            'They can slowly regrow, roughly a millimeter a day',
            'They never recover in any way',
            'They fully heal within a few hours',
            'They are replaced by bone tissue',
          ],
          answer: 0,
          explain: 'Peripheral nerves have a limited but real ability to regrow, which the central nervous system lacks.',
        },
      ],
    },
  ],
}
