import {
  BODY, ellipsoidMesh, tubeMesh, latheMesh, torusMesh, place, group,
} from './helpers.js'

// side: +1 = anatomical left (+x), -1 = anatomical right (-x)
const SIDES = [1, -1]

const AIRWAY_COLOR = '#d9c8b8'
const LUNG_COLOR = '#d88a8a'

// Trachea runs from just below the larynx down to the carina,
// drifting slightly posterior on the way down.
const TRACHEA_TOP = { x: 0, y: 1.435, z: 0.02 }
const TRACHEA_BOTTOM = { x: 0, y: 1.345, z: 0.012 }

function lungLandmark(side) {
  return side > 0 ? BODY.lungL : BODY.lungR
}

function lungMeshes(landmark, rx) {
  const body = ellipsoidMesh(rx, 0.125, 0.08, LUNG_COLOR)
  place(body, landmark.x, landmark.y, landmark.z)
  // Smaller ellipsoid at the apex tapers the top into a rounded peak.
  const apex = ellipsoidMesh(rx * 0.66, 0.05, 0.055, LUNG_COLOR)
  place(apex, landmark.x, landmark.y + 0.08, landmark.z)
  return [body, apex]
}

export default {
  id: 'respiratory',
  name: 'Respiratory System',
  tagline: 'Gas exchange: oxygen in, carbon dioxide out',
  color: '#4ea8de',
  order: 3,
  parts: [
    {
      id: 'larynx',
      name: 'Larynx',
      build() {
        // Lathe profile: a short cartilage box, widest just below the middle,
        // closed at both ends. Half-height 0.0175 (total h 0.035), max r 0.018.
        const larynx = latheMesh(
          [
            [0.002, -0.0175],
            [0.013, -0.0155],
            [0.018, -0.004],
            [0.016, 0.007],
            [0.010, 0.016],
            [0.002, 0.0175],
          ],
          '#c9b59a',
        )
        place(larynx, 0, 1.455, 0.022)
        return group(larynx)
      },
      info: {
        function:
          'The larynx, or voice box, sits at the top of the airway and houses your vocal cords. Air passing over the vocal cords makes them vibrate, which produces the sound of your voice. It also acts as a gatekeeper, closing during swallowing so food goes down the esophagus instead of your airway.',
        facts: [
          'The Adam\'s apple is the front of the thyroid cartilage, the largest cartilage of the larynx.',
          'The epiglottis is a cartilage flap that folds over the larynx when you swallow, keeping food and drink out of the airway.',
          'Pitch changes when small muscles tighten or relax the vocal cords: tighter cords vibrate faster and produce higher notes.',
        ],
        bioengineering:
          'People who lose their larynx to cancer can speak again using voice prostheses, small valves implanted between the trachea and esophagus, or handheld electrolarynx devices that generate vibration externally. Researchers are also tissue-engineering laryngeal cartilage and testing 3D printed implants to rebuild damaged voice boxes.',
      },
      quiz: [
        {
          question: 'What structures inside the larynx produce the sound of your voice?',
          choices: [
            'The vocal cords',
            'The tonsils',
            'The epiglottis',
            'The alveoli',
          ],
          answer: 0,
          explain: 'Air flowing past the vocal cords makes them vibrate, and that vibration is the raw sound of your voice.',
        },
        {
          question: 'What keeps food out of your airway when you swallow?',
          choices: [
            'The diaphragm contracts and seals the chest',
            'The epiglottis folds down over the larynx',
            'The vocal cords dissolve the food',
            'The bronchi pinch themselves shut',
          ],
          answer: 1,
          explain: 'The epiglottis tips down like a lid over the larynx during swallowing, directing food into the esophagus.',
        },
      ],
    },
    {
      id: 'trachea',
      name: 'Trachea',
      build() {
        const tube = tubeMesh(
          [
            TRACHEA_TOP,
            { x: 0, y: 1.405, z: 0.0175 },
            { x: 0, y: 1.375, z: 0.0145 },
            TRACHEA_BOTTOM,
          ],
          0.011,
          AIRWAY_COLOR,
        )
        // The tube leans slightly posterior; tilt the rings to match.
        const dy = TRACHEA_TOP.y - TRACHEA_BOTTOM.y
        const dz = TRACHEA_TOP.z - TRACHEA_BOTTOM.z
        const tilt = Math.atan2(dz, dy)
        const rings = []
        const ringCount = 6
        for (let i = 0; i < ringCount; i += 1) {
          const t = (i + 0.5) / ringCount
          const ring = torusMesh(0.013, 0.003, AIRWAY_COLOR)
          place(
            ring,
            0,
            TRACHEA_TOP.y - dy * t,
            TRACHEA_TOP.z - dz * t,
            { x: Math.PI / 2 + tilt },
          )
          rings.push(ring)
        }
        return group(tube, ...rings)
      },
      info: {
        function:
          'The trachea, or windpipe, is the main air highway connecting your larynx to your lungs. Stiff cartilage rings hold it open so air can always flow, even when you twist your neck or pressure changes during breathing. Its lining also traps dust and microbes before they can reach the lungs.',
        facts: [
          'The adult trachea is about 10 to 12 centimeters long, roughly the length of your index finger.',
          'It is held open by 16 to 20 C-shaped cartilage rings; the open side faces the esophagus so food can bulge past as you swallow.',
          'The lining is covered in cilia, tiny hair-like structures that constantly sweep mucus and trapped particles up and away from the lungs.',
        ],
        bioengineering:
          'Airway stents are routinely placed inside narrowed or collapsing tracheas to hold them open, much like vascular stents in arteries. For infants whose airway cartilage is too soft, surgeons have implanted 3D printed bioresorbable splints that support the trachea and then dissolve as the child grows.',
      },
      quiz: [
        {
          question: 'What keeps the trachea from collapsing when you breathe in?',
          choices: [
            'Bone segments fused along its length',
            'C-shaped rings of cartilage',
            'Constant muscle contraction',
            'High pressure from the esophagus behind it',
          ],
          answer: 1,
          explain: 'C-shaped cartilage rings stiffen the trachea so the airway stays open under changing pressure.',
        },
        {
          question: 'What do the cilia lining the trachea do?',
          choices: [
            'Absorb oxygen directly into the blood',
            'Vibrate to produce sound',
            'Sweep mucus and trapped particles up and out of the airway',
            'Pump air downward into the lungs',
          ],
          answer: 2,
          explain: 'Cilia beat in waves that move mucus, with its trapped dust and microbes, up toward the throat.',
        },
      ],
    },
    {
      id: 'bronchi',
      name: 'Bronchi',
      build() {
        const branches = SIDES.flatMap((side) => {
          const main = tubeMesh(
            [
              TRACHEA_BOTTOM,
              { x: side * 0.022, y: 1.328, z: 0.007 },
              { x: side * 0.05, y: 1.30, z: 0 },
            ],
            0.008,
            AIRWAY_COLOR,
          )
          const upper = tubeMesh(
            [
              { x: side * 0.05, y: 1.30, z: 0 },
              { x: side * 0.065, y: 1.325, z: 0 },
              { x: side * 0.078, y: 1.35, z: 0 },
            ],
            0.005,
            AIRWAY_COLOR,
          )
          const lower = tubeMesh(
            [
              { x: side * 0.05, y: 1.30, z: 0 },
              { x: side * 0.07, y: 1.27, z: 0.005 },
              { x: side * 0.088, y: 1.235, z: 0.008 },
            ],
            0.005,
            AIRWAY_COLOR,
          )
          return [main, upper, lower]
        })
        return group(...branches)
      },
      info: {
        function:
          'The bronchi are the branching pipes that carry air from the trachea into each lung. The two main bronchi split again and again into ever smaller tubes, spreading air evenly through the lung tissue. Think of them as the distribution network between the windpipe and the tiny air sacs where gas exchange happens.',
        facts: [
          'The trachea splits into the left and right main bronchi at a ridge of cartilage called the carina.',
          'The right main bronchus is wider and more vertical than the left, which is why inhaled objects most often end up in the right lung.',
          'From the trachea down to the air sacs, the airways branch roughly 23 times, ending in tubes less than a millimeter wide.',
        ],
        bioengineering:
          'Steerable robotic bronchoscopes now navigate this branching maze to biopsy deep lung nodules that older tools could not reach. Engineers also model the bronchial tree to design inhalers and aerosol drugs, tuning particle size so medicine lands in the right airway generation. Airway-on-a-chip devices line tiny channels with living bronchial cells to study asthma and test new drugs.',
      },
      quiz: [
        {
          question: 'Why do inhaled objects most often lodge in the right lung?',
          choices: [
            'The right main bronchus is wider and more vertical',
            'The left lung has no bronchus of its own',
            'The right lung actively sucks harder',
            'The carina deflects everything to the right on purpose',
          ],
          answer: 0,
          explain: 'The right main bronchus runs steeper and wider than the left, so falling objects tend to follow it.',
        },
        {
          question: 'What is the carina?',
          choices: [
            'The muscle that powers coughing',
            'The cartilage ridge where the trachea splits into the two main bronchi',
            'The membrane wrapping each lung',
            'The smallest air sac in the lung',
          ],
          answer: 1,
          explain: 'The carina is the ridge at the bottom of the trachea where the airway forks into the left and right main bronchi.',
        },
      ],
    },
    {
      id: 'lung-right',
      name: 'Right Lung',
      build() {
        return group(...lungMeshes(BODY.lungR, 0.068))
      },
      info: {
        function:
          'The right lung takes in air and passes oxygen into your blood while removing carbon dioxide. The real work happens in millions of microscopic air sacs called alveoli, each wrapped in tiny blood vessels. Every cell in your body depends on the oxygen this exchange delivers.',
        facts: [
          'The right lung has three lobes, one more than the left.',
          'It is slightly shorter than the left lung because the liver pushes the right side of the diaphragm up, but it is also a bit broader.',
          'Together your lungs contain hundreds of millions of alveoli, giving a gas exchange surface of roughly 70 square meters, far larger than the surface of your skin.',
        ],
        bioengineering:
          'ECMO machines act as temporary artificial lungs, oxygenating blood outside the body when a patient\'s own lungs fail. Lung-on-a-chip devices recreate the alveolar wall, complete with stretching to mimic breathing, and are used to study disease and test drugs. Researchers are also stripping donor lungs down to their protein scaffold and reseeding them with cells, aiming at lab-grown lungs for transplant.',
      },
      quiz: [
        {
          question: 'How many lobes does the right lung have?',
          choices: ['One', 'Two', 'Three', 'Four'],
          answer: 2,
          explain: 'The right lung has three lobes, while the left lung has two.',
        },
        {
          question: 'Where in the lung does oxygen actually enter the blood?',
          choices: [
            'In the trachea',
            'In the alveoli, the tiny air sacs',
            'In the larynx',
            'In the pleural fluid around the lung',
          ],
          answer: 1,
          explain: 'Oxygen crosses the thin walls of the alveoli into the capillaries that surround them.',
        },
      ],
    },
    {
      id: 'lung-left',
      name: 'Left Lung',
      build() {
        // Slightly narrower than the right lung: the cardiac notch
        // leaves room for the heart on this side.
        return group(...lungMeshes(BODY.lungL, 0.060))
      },
      info: {
        function:
          'The left lung does the same job as the right: it moves oxygen into the blood and carbon dioxide out through its alveoli. It is slightly smaller than the right lung because it shares the left side of the chest with the heart. The two lungs work as one unit, filling and emptying together with every breath.',
        facts: [
          'The left lung has two lobes, one fewer than the right.',
          'Its front edge has an indentation called the cardiac notch, which fits around the heart.',
          'Each lung sits inside a double-layered pleural sac with a thin film of slippery fluid, letting it slide smoothly against the chest wall as you breathe.',
        ],
        bioengineering:
          'Premature babies whose alveoli lack surfactant, the soap-like film that keeps air sacs from collapsing, are treated with engineered replacement surfactant, one of neonatal medicine\'s biggest wins. Ex vivo lung perfusion machines keep donor lungs breathing and supplied with warm fluid outside the body, letting surgeons test and recondition them before transplant.',
      },
      quiz: [
        {
          question: 'Why is the left lung narrower than the right lung?',
          choices: [
            'It receives less air from the trachea',
            'The heart occupies space on the left side of the chest',
            'It contains no alveoli',
            'The stomach sits inside it',
          ],
          answer: 1,
          explain: 'The heart sits mostly on the left, so the left lung is narrower and has a cardiac notch to fit around it.',
        },
        {
          question: 'How many lobes does the left lung have?',
          choices: ['One', 'Two', 'Three', 'Four'],
          answer: 1,
          explain: 'The left lung has two lobes, leaving room for the heart, while the right has three.',
        },
      ],
    },
    {
      id: 'diaphragm',
      name: 'Diaphragm',
      build() {
        const dome = ellipsoidMesh(0.15, 0.055, 0.105, '#b06a5a', {
          thetaLength: Math.PI / 2,
        })
        place(dome, 0, BODY.diaphragmY, 0)
        return group(dome)
      },
      info: {
        function:
          'The diaphragm is the dome-shaped muscle under your lungs and the main engine of breathing. When it contracts, the dome flattens downward, the chest cavity expands, and air rushes into the lungs. When it relaxes, the dome springs back up and air flows out.',
        facts: [
          'The diaphragm separates the chest cavity from the abdominal cavity.',
          'It is controlled by the phrenic nerve, which runs down from the neck; hiccups are sudden involuntary spasms of the diaphragm.',
          'During quiet breathing the diaphragm does most of the work of inhaling, while exhaling is largely passive recoil.',
        ],
        bioengineering:
          'Diaphragm pacing systems stimulate the phrenic nerve or the muscle itself with implanted electrodes, letting some people with high spinal cord injuries breathe without a mechanical ventilator. Engineers also study diaphragm motion with sensors and imaging to drive smarter ventilators that sync with a patient\'s own breathing effort.',
      },
      quiz: [
        {
          question: 'What happens when the diaphragm contracts?',
          choices: [
            'The dome flattens, the chest expands, and air flows into the lungs',
            'The dome rises and pushes air out of the lungs',
            'The lungs squeeze shut to trap air',
            'The heart pauses to make room for air',
          ],
          answer: 0,
          explain: 'Contraction flattens the dome downward, expanding the chest so air is drawn into the lungs.',
        },
        {
          question: 'Which nerve drives the diaphragm?',
          choices: [
            'The optic nerve',
            'The sciatic nerve',
            'The phrenic nerve',
            'The vagus nerve alone',
          ],
          answer: 2,
          explain: 'The phrenic nerve carries the signals from the brainstem that make the diaphragm contract.',
        },
      ],
    },
  ],
}
