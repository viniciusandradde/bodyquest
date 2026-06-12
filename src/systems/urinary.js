import {
  BODY, ellipsoidMesh, tubeMesh, coneMesh, place, group,
} from './helpers.js'

// side: +1 = anatomical left (+x), -1 = anatomical right (-x)
const SIDES = [1, -1]

function kidneyLandmark(side) {
  return side > 0 ? BODY.kidneyL : BODY.kidneyR
}

export default {
  id: 'urinary',
  name: 'Urinary System',
  tagline: 'Filtration: your built-in water treatment plant',
  color: '#2ec4b6',
  order: 6,
  parts: [
    {
      id: 'kidneys',
      name: 'Kidneys',
      build() {
        const kidneys = SIDES.map((side) => {
          const lm = kidneyLandmark(side)
          const bean = ellipsoidMesh(0.028, 0.05, 0.024, '#7a3b2e')
          // Positive z rotation tips the top of the +x (left) kidney toward
          // the midline, mirroring the real medial tilt toward the spine.
          place(bean, lm.x, lm.y, lm.z, { z: side * 0.25 })
          return bean
        })
        return group(...kidneys)
      },
      info: {
        function:
          'The kidneys filter your blood, pulling out waste products and extra water to make urine. They also fine-tune the levels of salt, potassium, and acid in your body and keep your blood pressure stable. Without this constant cleanup, waste would build up in your blood within days.',
        facts: [
          'Your kidneys filter about 180 liters of fluid from your blood each day, but almost all of it is reabsorbed, leaving only 1 to 2 liters of urine.',
          'Each kidney contains roughly one million nephrons, the microscopic units that do the actual filtering.',
          'Kidneys also act as hormone factories: they release erythropoietin, which tells your bone marrow to make red blood cells.',
        ],
        bioengineering:
          'Dialysis machines are essentially external artificial kidneys, and they keep millions of people alive today. Researchers are now building implantable artificial kidneys that use silicon nanopore membranes and living kidney cells to filter blood without a machine. Lab-grown kidney organoids, tiny kidney-like tissues grown from stem cells, are already used to study disease and test drugs.',
      },
      quiz: [
        {
          question: 'What is the main job of the nephrons inside the kidney?',
          choices: [
            'Filtering blood and forming urine',
            'Storing urine until it is released',
            'Producing insulin for blood sugar control',
            'Pumping blood through the kidney',
          ],
          answer: 0,
          explain: 'Each nephron filters blood and reabsorbs what the body wants to keep, leaving urine behind.',
        },
        {
          question: 'Which hormone do the kidneys release to boost red blood cell production?',
          choices: ['Insulin', 'Erythropoietin', 'Adrenaline', 'Melatonin'],
          answer: 1,
          explain: 'Erythropoietin from the kidneys signals the bone marrow to make more red blood cells.',
        },
      ],
    },
    {
      id: 'adrenal-glands',
      name: 'Adrenal Glands',
      build() {
        const glands = SIDES.map((side) => {
          const lm = kidneyLandmark(side)
          const cap = coneMesh(0.016, 0.024, '#e8c468')
          // Sit on the medially tilted upper pole, apex leaning toward the midline.
          place(cap, lm.x - side * 0.012, lm.y + 0.055, lm.z, { z: side * 0.2 })
          return cap
        })
        return group(...glands)
      },
      info: {
        function:
          'The adrenal glands are small hormone factories sitting on top of each kidney. They make adrenaline for fast stress responses, cortisol for longer-term stress and metabolism, and aldosterone, which tells the kidneys how much salt and water to keep. That last job ties them directly into fluid balance and blood pressure.',
        facts: [
          'Each adrenal gland has two distinct parts: an outer cortex that makes steroid hormones like cortisol, and an inner medulla that makes adrenaline.',
          'Aldosterone from the adrenal cortex makes the kidneys hold on to sodium and water, which raises blood pressure.',
          'Adrenaline can raise your heart rate within seconds as part of the fight or flight response.',
        ],
        bioengineering:
          'Bioengineers are developing wearable and implantable biosensors that track cortisol continuously, which could give doctors a real-time readout of stress hormones instead of single blood tests. Researchers are also growing adrenal-like cells and organoids from stem cells, aiming at cell-based replacements for people whose adrenal glands fail.',
      },
      quiz: [
        {
          question: 'Where are the adrenal glands located?',
          choices: [
            'Behind the bladder',
            'At the base of the brain',
            'On top of each kidney',
            'Underneath the liver',
          ],
          answer: 2,
          explain: 'Each adrenal gland sits like a small cap on the upper pole of a kidney.',
        },
        {
          question: 'Which hormone from the adrenal medulla drives the fight or flight response?',
          choices: ['Insulin', 'Adrenaline', 'Estrogen', 'Thyroxine'],
          answer: 1,
          explain: 'The adrenal medulla releases adrenaline, which rapidly speeds up the heart and sharpens the body for action.',
        },
      ],
    },
    {
      id: 'ureters',
      name: 'Ureters',
      build() {
        const tubes = SIDES.map((side) =>
          tubeMesh(
            [
              { x: side * 0.05, y: 1.02, z: -0.05 },
              { x: side * 0.045, y: 0.99, z: -0.03 },
              { x: side * 0.035, y: 0.96, z: 0.0 },
              { x: side * 0.022, y: 0.94, z: 0.025 },
              { x: side * 0.015, y: 0.93, z: 0.04 },
            ],
            0.004,
            '#d9d2c0',
            { tubularSegments: 32, radialSegments: 8 },
          ),
        )
        return group(...tubes)
      },
      info: {
        function:
          'The ureters are two muscular tubes that carry urine from the kidneys down to the bladder. Their walls squeeze in rhythmic waves, so urine keeps moving no matter what position your body is in. Where each ureter enters the bladder, a one-way valve effect stops urine from flowing back up toward the kidneys.',
        facts: [
          'Each adult ureter is about 25 to 30 centimeters long.',
          'Urine moves through the ureters by peristalsis, wave-like muscle contractions, not just gravity.',
          'Kidney stones often cause intense pain when they get stuck inside a ureter on the way down.',
        ],
        bioengineering:
          'Ureteral stents, thin flexible tubes placed inside a blocked ureter, are one of the most common urology implants and keep urine flowing past stones or strictures. Engineers are working on biodegradable stents that dissolve after healing, removing the need for a second procedure, and on tissue-engineered grafts to replace damaged ureter segments.',
      },
      quiz: [
        {
          question: 'What do the ureters connect?',
          choices: [
            'The bladder to the outside of the body',
            'The kidneys to the bladder',
            'The kidneys to the liver',
            'The stomach to the bladder',
          ],
          answer: 1,
          explain: 'Each ureter carries urine from one kidney down to the bladder.',
        },
        {
          question: 'How does urine travel down the ureters?',
          choices: [
            'Gravity alone pulls it down',
            'Blood pressure pushes it through',
            'Rhythmic muscle contractions called peristalsis',
            'Tiny hairs called cilia sweep it along',
          ],
          answer: 2,
          explain: 'Peristaltic waves in the ureter walls push urine along, which is why drainage works even when you are lying down.',
        },
      ],
    },
    {
      id: 'bladder',
      name: 'Bladder',
      build() {
        // Sphere r 0.04 squashed to 85 percent height.
        const sac = ellipsoidMesh(0.04, 0.034, 0.04, '#d9b48f')
        place(sac, BODY.bladder.x, BODY.bladder.y, BODY.bladder.z)
        return group(sac)
      },
      info: {
        function:
          'The bladder is a stretchy muscular bag that stores urine until you choose to release it. As it fills, stretch sensors in its wall report to the brain, which is what you feel as the urge to go. When you decide to empty it, the bladder wall muscle contracts and squeezes the urine out.',
        facts: [
          'An adult bladder comfortably holds about 400 to 600 milliliters of urine.',
          'The bladder wall contains the detrusor muscle, which contracts to push urine out.',
          'The bladder wall is folded when empty and smooths out as it stretches to fill.',
        ],
        bioengineering:
          'The bladder was one of the first lab-grown organs ever implanted in humans: in the 2000s, surgeons implanted bladders engineered from patients own cells grown on biodegradable scaffolds. Implanted sacral nerve stimulators, small devices similar to pacemakers, are used today to restore bladder control by modulating the nerves that drive it.',
      },
      quiz: [
        {
          question: 'Which muscle contracts to empty the bladder?',
          choices: [
            'The diaphragm',
            'The detrusor muscle',
            'The cardiac muscle',
            'The biceps',
          ],
          answer: 1,
          explain: 'The detrusor muscle in the bladder wall squeezes urine out when you urinate.',
        },
        {
          question: 'Roughly how much urine does an adult bladder comfortably hold?',
          choices: [
            'About 10 milliliters',
            'About 50 milliliters',
            'About 400 to 600 milliliters',
            'About 5 liters',
          ],
          answer: 2,
          explain: 'A typical adult bladder holds around half a liter comfortably before the urge becomes strong.',
        },
      ],
    },
    {
      id: 'urethra',
      name: 'Urethra',
      build() {
        const duct = tubeMesh(
          [
            { x: 0, y: 0.87, z: 0.05 },
            { x: 0, y: 0.835, z: 0.046 },
            { x: 0, y: 0.8, z: 0.04 },
          ],
          0.0035,
          '#d9b48f',
          { tubularSegments: 16, radialSegments: 8 },
        )
        return group(duct)
      },
      info: {
        function:
          'The urethra is the final tube of the urinary system, carrying urine from the bladder out of the body. Two ring-shaped sphincter muscles control the flow: an inner one that works automatically and an outer one you control consciously. That voluntary outer ring is what lets you decide when to go.',
        facts: [
          'The urethra is much shorter in females than in males, which is one reason urinary tract infections are more common in women.',
          'Flow is controlled by two sphincters: the internal one is involuntary, the external one is under voluntary control.',
          'In males the urethra is shared by the urinary and reproductive systems.',
        ],
        bioengineering:
          'Tissue engineers have grown urethral tubes from patients own cells on scaffolds and successfully implanted them, an early real-world win for regenerative medicine. For severe incontinence, surgeons implant artificial urinary sphincters, cuff devices the patient operates with a small pump, to restore voluntary control.',
      },
      quiz: [
        {
          question: 'What does the urethra do?',
          choices: [
            'Carries urine from the bladder out of the body',
            'Carries urine from the kidney to the bladder',
            'Filters waste out of the blood',
            'Stores urine between bathroom visits',
          ],
          answer: 0,
          explain: 'The urethra is the exit tube that drains the bladder to the outside.',
        },
        {
          question: 'Which structure gives you voluntary control over urination?',
          choices: [
            'The internal urethral sphincter',
            'The external urethral sphincter',
            'The detrusor muscle',
            'The pyloric sphincter',
          ],
          answer: 1,
          explain: 'The external urethral sphincter is skeletal muscle under conscious control, unlike the automatic internal sphincter.',
        },
      ],
    },
  ],
}
