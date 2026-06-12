import {
  BODY, ellipsoidMesh, tubeMesh, capsuleMesh, place, group,
} from './helpers.js'

// Cardiovascular system: heart plus the major vessels, stylized like a
// clean educational illustration. +x is the body's anatomical LEFT.

export default {
  id: 'cardiovascular',
  name: 'Cardiovascular System',
  tagline: 'The pump and pipes that move 5 liters of blood',
  color: '#e63946',
  order: 2,
  parts: [
    {
      id: 'heart',
      name: 'Heart',
      build() {
        // Main muscular body, tilted so the apex points down and left.
        const body = ellipsoidMesh(0.048, 0.062, 0.045, '#c0392b')
        place(body, BODY.heart.x, BODY.heart.y, BODY.heart.z, { z: -0.35 })

        // Atria bulge sitting on top of the ventricles.
        const atria = ellipsoidMesh(0.04, 0.028, 0.04, '#b03a2e')
        place(atria, BODY.heart.x, BODY.heart.y + 0.045, BODY.heart.z)

        // Two short great-vessel stubs emerging from the top.
        const stubA = tubeMesh(
          [
            { x: 0.012, y: 1.322, z: 0.035 },
            { x: 0.006, y: 1.36, z: 0.03 },
          ],
          0.011, '#c75b4e',
        )
        const stubB = tubeMesh(
          [
            { x: 0.038, y: 1.322, z: 0.02 },
            { x: 0.046, y: 1.355, z: 0.015 },
          ],
          0.011, '#6b7fc4',
        )

        return group(body, atria, stubA, stubB)
      },
      info: {
        function:
          'The heart is a muscular pump about the size of your fist. It pushes blood around two loops: a short one through the lungs to pick up oxygen, and a long one through the rest of the body to deliver it. Every cell depends on the steady flow it creates.',
        facts: [
          'It beats about 100,000 times a day.',
          'It has four chambers: two atria that receive blood and two ventricles that pump it out.',
          'At rest it pumps about 5 liters of blood per minute, close to your entire blood volume.',
        ],
        bioengineering:
          'The heart is a flagship target for bioengineering. Pacemakers correct its electrical rhythm, replacement valves and ventricular assist devices take over for failing parts, and total artificial hearts can bridge patients to transplant. Researchers are also growing heart tissue patches from stem cells to repair damage after heart attacks.',
      },
      quiz: [
        {
          question: 'What do the heart’s ventricles do?',
          choices: [
            'Receive blood returning from the body',
            'Pump blood out of the heart',
            'Filter waste out of the blood',
            'Produce red blood cells',
          ],
          answer: 1,
          explain: 'The two ventricles are the pumping chambers, while the atria receive incoming blood.',
        },
        {
          question: 'Roughly how much blood does the heart pump per minute at rest?',
          choices: ['0.5 liters', '5 liters', '20 liters', '50 liters'],
          answer: 1,
          explain: 'Resting cardiac output is about 5 liters per minute, close to the body’s total blood volume.',
        },
      ],
    },
    {
      id: 'aorta',
      name: 'Aorta',
      build() {
        // Ascending aorta, arch, and descending aorta in front of the spine.
        const arch = tubeMesh(
          [
            { x: 0.02, y: 1.32, z: 0.03 },
            { x: 0.012, y: 1.38, z: 0.018 },
            { x: 0, y: 1.4, z: 0 },
            { x: 0.006, y: 1.388, z: -0.025 },
            { x: 0.01, y: 1.36, z: -0.04 },
            { x: 0.01, y: 1.25, z: -0.045 },
            { x: 0.01, y: 1.1, z: -0.045 },
            { x: 0.01, y: 0.96, z: -0.04 },
          ],
          0.012, '#e63946',
        )

        // Iliac branches toward each hip.
        const iliacL = tubeMesh(
          [
            { x: 0.01, y: 0.96, z: -0.04 },
            { x: 0.045, y: 0.92, z: -0.02 },
            { x: 0.07, y: 0.88, z: 0 },
          ],
          0.009, '#e63946',
        )
        const iliacR = tubeMesh(
          [
            { x: 0.01, y: 0.96, z: -0.04 },
            { x: -0.035, y: 0.92, z: -0.02 },
            { x: -0.07, y: 0.88, z: 0 },
          ],
          0.009, '#e63946',
        )

        return group(arch, iliacL, iliacR)
      },
      info: {
        function:
          'The aorta is the body’s main artery. It receives oxygen-rich blood from the left ventricle, arches over the heart, and runs down in front of the spine, branching to feed the head, arms, organs, and legs. Because it carries the heart’s full output, it handles the highest blood pressure in the body.',
        facts: [
          'The aorta is the largest artery in the body, about 2.5 centimeters wide in adults.',
          'Its elastic wall stretches with each heartbeat and recoils to keep blood flowing between beats.',
          'At the level of the pelvis it splits into the two iliac arteries that supply the legs.',
        ],
        bioengineering:
          'Aortic aneurysms, dangerous bulges in the vessel wall, are now often repaired with stent grafts threaded in through a leg artery instead of open surgery. Synthetic graft fabrics like Dacron have replaced sections of diseased aorta for decades. Tissue engineers are working toward living vascular grafts that could grow and remodel with the patient.',
      },
      quiz: [
        {
          question: 'Where does the blood in the aorta come from?',
          choices: ['The right ventricle', 'The left ventricle', 'The lungs directly', 'The liver'],
          answer: 1,
          explain: 'The left ventricle pumps oxygen-rich blood into the aorta with each beat.',
        },
        {
          question: 'Why is the aorta’s wall elastic?',
          choices: [
            'To filter the blood as it passes',
            'To stretch with each heartbeat and keep blood flowing between beats',
            'To absorb oxygen from surrounding tissue',
            'To let white blood cells pass through',
          ],
          answer: 1,
          explain: 'Elastic recoil smooths the heart’s pulsing output into steadier flow.',
        },
      ],
    },
    {
      id: 'vena-cava',
      name: 'Venae Cavae',
      build() {
        // Inferior vena cava rising on the anatomical right of the spine.
        const inferior = tubeMesh(
          [
            { x: -0.04, y: 0.9, z: -0.03 },
            { x: -0.025, y: 1.0, z: -0.04 },
            { x: -0.018, y: 1.1, z: -0.04 },
            { x: -0.013, y: 1.2, z: -0.01 },
            { x: -0.01, y: 1.28, z: 0.01 },
          ],
          0.013, '#3d5a99',
        )

        // Superior vena cava dropping from the neck base into the heart.
        const superior = tubeMesh(
          [
            { x: -0.015, y: 1.42, z: -0.01 },
            { x: -0.013, y: 1.36, z: 0 },
            { x: -0.01, y: 1.3, z: 0.012 },
          ],
          0.013, '#3d5a99',
        )

        return group(inferior, superior)
      },
      info: {
        function:
          'The venae cavae are the two largest veins in the body. The superior vena cava drains oxygen-poor blood from the head and arms, the inferior vena cava drains the lower body, and both empty into the heart’s right atrium. They complete the long loop of the circulation at very low pressure.',
        facts: [
          'Both venae cavae empty into the right atrium of the heart.',
          'The blood they carry is low in oxygen and on its way to the lungs.',
          'Vein walls are thinner than artery walls because venous blood pressure is much lower.',
        ],
        bioengineering:
          'The inferior vena cava is a common site for implanted filters that catch blood clots traveling up from the legs before they can reach the lungs. Central venous catheters for drugs and monitoring are routinely placed with their tips near the superior vena cava. Designing devices for these low-pressure, thin-walled vessels is a classic biomedical engineering problem.',
      },
      quiz: [
        {
          question: 'Where do the venae cavae deliver their blood?',
          choices: ['The left atrium', 'The right atrium', 'The aorta', 'The lungs directly'],
          answer: 1,
          explain: 'Both great veins empty into the right atrium, which sends the blood on toward the lungs.',
        },
        {
          question: 'What kind of blood do the venae cavae carry?',
          choices: [
            'Oxygen-rich blood from the lungs',
            'Oxygen-poor blood returning from the body',
            'Filtered blood from the kidneys only',
            'Blood that contains no red cells',
          ],
          answer: 1,
          explain: 'They return oxygen-poor blood from the body to the right side of the heart.',
        },
      ],
    },
    {
      id: 'pulmonary-vessels',
      name: 'Pulmonary Vessels',
      build() {
        // Pulmonary arteries: heart top out to each lung center.
        const arteryL = tubeMesh(
          [
            { x: 0, y: 1.31, z: 0.02 },
            { x: 0.045, y: 1.305, z: 0.01 },
            { x: 0.085, y: 1.28, z: 0 },
          ],
          0.009, '#5577cc',
        )
        const arteryR = tubeMesh(
          [
            { x: 0, y: 1.31, z: 0.02 },
            { x: -0.045, y: 1.305, z: 0.01 },
            { x: -0.085, y: 1.28, z: 0 },
          ],
          0.009, '#5577cc',
        )

        // Pulmonary veins: each lung back to the heart, slightly lower.
        const veinL = tubeMesh(
          [
            { x: 0.085, y: 1.265, z: 0.005 },
            { x: 0.05, y: 1.275, z: 0.018 },
            { x: 0.012, y: 1.292, z: 0.028 },
          ],
          0.007, '#d98c8c',
        )
        const veinR = tubeMesh(
          [
            { x: -0.085, y: 1.265, z: 0.005 },
            { x: -0.045, y: 1.275, z: 0.018 },
            { x: 0.005, y: 1.292, z: 0.028 },
          ],
          0.007, '#d98c8c',
        )

        return group(arteryL, arteryR, veinL, veinR)
      },
      info: {
        function:
          'The pulmonary vessels connect the heart to the lungs. Pulmonary arteries carry oxygen-poor blood from the right side of the heart into the lungs, and pulmonary veins return freshly oxygenated blood to the left side. This short loop is where blood swaps carbon dioxide for oxygen.',
        facts: [
          'The pulmonary arteries are the only arteries that carry oxygen-poor blood.',
          'The pulmonary veins are the only veins that carry oxygen-rich blood.',
          'All of the blood the heart pumps passes through this loop on every circuit of the body.',
        ],
        bioengineering:
          'Heart-lung machines and ECMO circuits temporarily take over this loop, routing blood through an artificial membrane oxygenator outside the body. Engineers also design stents and valved conduits to repair pulmonary vessels in children born with heart defects. A compact, clot-resistant artificial lung remains an active research goal.',
      },
      quiz: [
        {
          question: 'What is unusual about the pulmonary arteries?',
          choices: [
            'They carry oxygen-poor blood',
            'They carry blood toward the heart',
            'They have no muscular wall',
            'They contain digestive enzymes',
          ],
          answer: 0,
          explain: 'Arteries carry blood away from the heart, and in this loop that blood is oxygen-poor on its way to the lungs.',
        },
        {
          question: 'What happens to blood in the pulmonary loop?',
          choices: [
            'It is filtered by the kidneys',
            'It picks up oxygen and drops off carbon dioxide',
            'It gains new red blood cells',
            'It is warmed by the liver',
          ],
          answer: 1,
          explain: 'Gas exchange in the lungs loads the blood with oxygen and removes carbon dioxide.',
        },
      ],
    },
    {
      id: 'neck-vessels',
      name: 'Carotids & Jugulars',
      build() {
        // Carotid arteries, slightly anterior and medial.
        const carotidL = capsuleMesh(
          { x: 0.03, y: 1.4, z: 0.025 },
          { x: 0.03, y: 1.56, z: 0.025 },
          0.005, '#e63946',
        )
        const carotidR = capsuleMesh(
          { x: -0.03, y: 1.4, z: 0.025 },
          { x: -0.03, y: 1.56, z: 0.025 },
          0.005, '#e63946',
        )

        // Jugular veins, slightly lateral and deeper.
        const jugularL = capsuleMesh(
          { x: 0.045, y: 1.4, z: 0.015 },
          { x: 0.045, y: 1.56, z: 0.015 },
          0.006, '#3d5a99',
        )
        const jugularR = capsuleMesh(
          { x: -0.045, y: 1.4, z: 0.015 },
          { x: -0.045, y: 1.56, z: 0.015 },
          0.006, '#3d5a99',
        )

        return group(carotidL, carotidR, jugularL, jugularR)
      },
      info: {
        function:
          'The carotid arteries run up either side of the neck and deliver a large share of the brain’s blood supply. The jugular veins run alongside them and drain blood from the head back toward the heart. Because the brain cannot store oxygen, flow through these vessels matters every second.',
        facts: [
          'You can feel the carotid pulse on either side of the neck, just beside the windpipe.',
          'The brain receives roughly 15 to 20 percent of the heart’s output despite its small size.',
          'The internal jugular veins drain blood from the brain toward the superior vena cava.',
        ],
        bioengineering:
          'Narrowed carotid arteries are a major stroke risk, and engineers have built carotid stents with mesh filters that trap debris during placement. Doppler ultrasound, a staple biomedical imaging tool, measures blood flow in these vessels noninvasively. The internal jugular vein is also a standard route for central lines and catheter-based devices.',
      },
      quiz: [
        {
          question: 'What do the carotid arteries mainly supply?',
          choices: ['The legs', 'The brain and head', 'The lungs', 'The kidneys'],
          answer: 1,
          explain: 'The carotids carry oxygen-rich blood up the neck to the head and brain.',
        },
        {
          question: 'What is the job of the jugular veins?',
          choices: [
            'Carry oxygen-rich blood up to the brain',
            'Drain blood from the head back toward the heart',
            'Pump blood using their own muscle',
            'Connect the lungs to the heart',
          ],
          answer: 1,
          explain: 'The jugulars are drainage lines returning blood from the head and brain to the heart.',
        },
      ],
    },
    {
      id: 'leg-vessels',
      name: 'Femoral Vessels',
      build() {
        // Artery (red, medial) and vein (blue, lateral) per leg, offset ~0.012.
        const arteryL = tubeMesh(
          [
            { x: 0.064, y: 0.88, z: 0.01 },
            { x: 0.085, y: 0.7, z: 0.018 },
            { x: 0.094, y: 0.5, z: 0.026 },
            { x: 0.1, y: 0.28, z: 0.012 },
            { x: 0.099, y: 0.07, z: 0.004 },
          ],
          0.006, '#e63946',
        )
        const veinL = tubeMesh(
          [
            { x: 0.076, y: 0.88, z: 0.004 },
            { x: 0.097, y: 0.7, z: 0.012 },
            { x: 0.106, y: 0.5, z: 0.02 },
            { x: 0.112, y: 0.28, z: 0.006 },
            { x: 0.111, y: 0.07, z: -0.002 },
          ],
          0.007, '#3d5a99',
        )
        const arteryR = tubeMesh(
          [
            { x: -0.064, y: 0.88, z: 0.01 },
            { x: -0.085, y: 0.7, z: 0.018 },
            { x: -0.094, y: 0.5, z: 0.026 },
            { x: -0.1, y: 0.28, z: 0.012 },
            { x: -0.099, y: 0.07, z: 0.004 },
          ],
          0.006, '#e63946',
        )
        const veinR = tubeMesh(
          [
            { x: -0.076, y: 0.88, z: 0.004 },
            { x: -0.097, y: 0.7, z: 0.012 },
            { x: -0.106, y: 0.5, z: 0.02 },
            { x: -0.112, y: 0.28, z: 0.006 },
            { x: -0.111, y: 0.07, z: -0.002 },
          ],
          0.007, '#3d5a99',
        )

        return group(arteryL, veinL, arteryR, veinR)
      },
      info: {
        function:
          'The femoral artery is the main supply line of the leg, branching from the pelvis and running down the thigh, while the femoral vein carries the blood back. With their continuations past the knee, they keep the largest muscles in the body fueled. They handle big swings in flow when you go from resting to running.',
        facts: [
          'The femoral artery is a standard entry point for catheter procedures, including some heart valve replacements.',
          'Leg veins contain one-way valves that stop blood from flowing backward against gravity.',
          'Contracting leg muscles squeeze the veins and help push blood back up toward the heart.',
        ],
        bioengineering:
          'Stents, balloons, and replacement heart valves are often threaded into the body through the femoral artery, so a lot of catheter engineering is built around this access route. Bypass grafts and stents restore flow in legs affected by peripheral artery disease. Compression devices that mimic the leg’s natural muscle pump help prevent clots in immobile patients.',
      },
      quiz: [
        {
          question: 'Why do leg veins have one-way valves?',
          choices: [
            'To speed the blood up',
            'To stop blood from flowing backward against gravity',
            'To filter clots out of the blood',
            'To add oxygen to the blood',
          ],
          answer: 1,
          explain: 'The valves keep blood moving toward the heart even though it must climb against gravity.',
        },
        {
          question: 'Why is the femoral artery important to medical device engineers?',
          choices: [
            'It is the only artery without a pulse',
            'It is a common entry point for threading catheters and devices into the circulation',
            'It carries oxygen-poor blood',
            'It connects directly to the brain',
          ],
          answer: 1,
          explain: 'Many catheter-based devices enter the bloodstream through the femoral artery at the groin.',
        },
      ],
    },
  ],
}
