import {
  BODY, sphereMesh, ellipsoidMesh, tubeMesh, capsuleMesh, place, group,
} from './helpers.js'

export default {
  id: 'digestive',
  name: 'Digestive System',
  tagline: 'A 9-meter tube that turns food into fuel',
  color: '#f4a261',
  order: 4,
  parts: [
    {
      id: 'esophagus',
      name: 'Esophagus',
      build() {
        const tube = tubeMesh([
          { x: 0, y: 1.44, z: -0.005 },
          { x: 0, y: 1.38, z: -0.025 },
          { x: 0, y: 1.3, z: -0.04 },
          { x: 0, y: 1.22, z: -0.04 },
          { x: 0, y: 1.16, z: -0.03 },
          { x: 0.015, y: 1.14, z: -0.005 },
          { x: 0.03, y: 1.13, z: 0.02 },
        ], 0.008, '#c98a7a')
        return group(tube)
      },
      info: {
        function: 'The esophagus is a muscular tube that carries swallowed food from your throat down to your stomach. It squeezes food along with coordinated waves of muscle contraction called peristalsis, so swallowing works even when you are lying down.',
        facts: [
          'It is about 25 centimeters long in adults.',
          'Peristalsis pushes food along actively, so gravity is not required to swallow.',
          'A muscular ring at the bottom, the lower esophageal sphincter, keeps stomach acid from flowing back up.',
        ],
        bioengineering: 'Tissue engineers are growing esophageal grafts on tubular scaffolds to replace segments damaged by cancer or injury. Expandable stents, a classic biomedical device, are routinely implanted to hold a narrowed esophagus open so patients can keep swallowing.',
      },
      quiz: [
        {
          question: 'What moves food down the esophagus?',
          choices: [
            'Gravity alone',
            'Waves of muscle contraction called peristalsis',
            'Suction created by the stomach',
            'Tiny hairs called cilia',
          ],
          answer: 1,
          explain: 'Coordinated muscle contractions push food along, which is why swallowing works even when lying down.',
        },
        {
          question: 'What normally keeps stomach acid from rising into the esophagus?',
          choices: [
            'The epiglottis',
            'The lower esophageal sphincter',
            'The diaphragm sealing the stomach shut',
            'The pyloric valve',
          ],
          answer: 1,
          explain: 'The lower esophageal sphincter is a muscular ring at the bottom of the tube that closes after food passes into the stomach.',
        },
      ],
    },
    {
      id: 'stomach',
      name: 'Stomach',
      build() {
        const body = ellipsoidMesh(0.042, 0.058, 0.04, '#e0986b')
        place(body, BODY.stomach.x, BODY.stomach.y, BODY.stomach.z, { z: 0.5 })
        const pylorus = ellipsoidMesh(0.028, 0.04, 0.03, '#e0986b')
        place(pylorus, 0.025, 1.06, 0.03, { z: -0.4 })
        return group(body, pylorus)
      },
      info: {
        function: 'The stomach is a stretchy, muscular pouch that stores food and mixes it with acid and enzymes. It churns everything into a paste called chyme, then releases it in small portions into the small intestine.',
        facts: [
          'Gastric juice contains hydrochloric acid with a pH of roughly 1.5 to 3.5.',
          'A constantly renewed mucus layer protects the stomach wall from digesting itself.',
          'Most meals spend about 2 to 4 hours in the stomach before moving on.',
        ],
        bioengineering: 'Researchers grow miniature stomach organoids from stem cells to study ulcers and test drugs without animal models. Implantable gastric electrical stimulators, cousins of the cardiac pacemaker, help manage some motility disorders, and ingestible sensor capsules can measure pH as they pass through.',
      },
      quiz: [
        {
          question: 'What is the semi-liquid mixture the stomach produces called?',
          choices: ['Bile', 'Chyme', 'Plasma', 'Lymph'],
          answer: 1,
          explain: 'The stomach churns food with acid and enzymes into a paste called chyme before passing it on.',
        },
        {
          question: 'Why does the stomach not digest its own wall?',
          choices: [
            'Its wall contains no protein',
            'Acid is only made while you sleep',
            'A mucus layer shields the stomach lining',
            'Stomach enzymes only activate in the intestine',
          ],
          answer: 2,
          explain: 'Cells in the lining constantly secrete protective mucus that keeps acid and enzymes off the wall.',
        },
      ],
    },
    {
      id: 'liver',
      name: 'Liver',
      build() {
        const lobe = ellipsoidMesh(0.1, 0.052, 0.075, '#8d3b2f')
        place(lobe, BODY.liver.x, BODY.liver.y, BODY.liver.z, { z: -0.15 })
        const gallbladder = sphereMesh(0.014, '#6b8e4e')
        place(gallbladder, -0.04, 1.08, 0.06)
        return group(lobe, gallbladder)
      },
      info: {
        function: 'The liver is your largest internal organ and the body\'s main chemical processing plant. It filters blood arriving from the gut, breaks down toxins, stores energy as glycogen, and makes bile that helps digest fats. The small green gallbladder tucked underneath stores that bile until a meal arrives.',
        facts: [
          'It is the largest internal organ in the human body.',
          'The liver can regenerate, regrowing to full size after a large portion is removed.',
          'It makes bile, which the gallbladder stores and releases to help digest fat.',
        ],
        bioengineering: 'Because liver tissue regenerates, it is a major target for tissue engineering, and lab-grown liver organoids are already used to test drugs for toxicity. Bioartificial liver support devices, which pass a patient\'s blood over living liver cells, are being developed as a bridge to transplant.',
      },
      quiz: [
        {
          question: 'Which ability makes the liver unusual among human organs?',
          choices: [
            'It can beat on its own',
            'It can regenerate lost tissue',
            'It works without any blood supply',
            'It can store air for emergencies',
          ],
          answer: 1,
          explain: 'The liver can regrow to its full size even after a large portion is surgically removed.',
        },
        {
          question: 'What does the gallbladder do?',
          choices: [
            'Makes bile from scratch',
            'Stores and releases bile made by the liver',
            'Filters toxins out of the blood',
            'Produces insulin',
          ],
          answer: 1,
          explain: 'The liver makes bile and the gallbladder stores it, squeezing it out when fatty food arrives.',
        },
      ],
    },
    {
      id: 'pancreas',
      name: 'Pancreas',
      build() {
        const tail = capsuleMesh(
          { x: -0.03, y: 1.06, z: 0.005 },
          { x: 0.055, y: 1.08, z: -0.005 },
          0.014,
          '#d9b380',
        )
        const head = sphereMesh(0.019, '#d9b380')
        place(head, -0.03, 1.06, 0.005)
        return group(tail, head)
      },
      info: {
        function: 'The pancreas is a gland tucked behind the stomach with two jobs. It sends digestive enzymes into the small intestine to break down fats, proteins, and carbohydrates, and it releases the hormones insulin and glucagon into the blood to control blood sugar.',
        facts: [
          'It is both a digestive gland and a hormone gland, a rare double role.',
          'Its hormone-producing cells sit in small clusters called islets of Langerhans.',
          'Its enzymes break down all three major nutrients: fats, proteins, and carbohydrates.',
        ],
        bioengineering: 'The artificial pancreas is a flagship bioengineering project: closed-loop systems that pair a continuous glucose sensor with an insulin pump are already on the market for people with type 1 diabetes. Researchers are also working on implanting encapsulated lab-grown islet cells to restore insulin production while shielding them from the immune system.',
      },
      quiz: [
        {
          question: 'Which two jobs does the pancreas handle?',
          choices: [
            'Filtering blood and storing bile',
            'Making digestive enzymes and blood sugar hormones',
            'Absorbing nutrients and storing vitamins',
            'Producing stomach acid and mucus',
          ],
          answer: 1,
          explain: 'The pancreas supplies enzymes to the intestine and releases insulin and glucagon into the blood.',
        },
        {
          question: 'Which pancreatic hormone lowers blood sugar?',
          choices: ['Glucagon', 'Adrenaline', 'Insulin', 'Bile'],
          answer: 2,
          explain: 'Insulin signals cells to take up glucose, while glucagon does the opposite and raises blood sugar.',
        },
      ],
    },
    {
      id: 'small-intestine',
      name: 'Small Intestine',
      build() {
        const coil = tubeMesh([
          { x: 0.025, y: 1.02, z: 0.025 },
          { x: -0.055, y: 1.005, z: 0.03 },
          { x: -0.068, y: 0.985, z: 0.04 },
          { x: 0.055, y: 0.985, z: 0.02 },
          { x: 0.068, y: 0.962, z: 0.04 },
          { x: -0.055, y: 0.962, z: 0.025 },
          { x: -0.068, y: 0.94, z: 0.045 },
          { x: 0.055, y: 0.94, z: 0.02 },
          { x: 0.068, y: 0.92, z: 0.04 },
          { x: 0.02, y: 0.925, z: 0.045 },
          { x: -0.03, y: 0.93, z: 0.02 },
          { x: -0.065, y: 0.92, z: 0.03 },
        ], 0.012, '#d98a7a')
        return group(coil)
      },
      info: {
        function: 'The small intestine is where most digestion finishes and nearly all nutrients are absorbed into the blood. Its inner wall is covered in millions of tiny finger-like projections called villi that create a huge absorption surface.',
        facts: [
          'At about 6 meters, it is the longest part of the digestive tract.',
          'It has three sections: the duodenum, jejunum, and ileum.',
          'Finger-like villi and even smaller microvilli multiply its inner surface area for absorption.',
        ],
        bioengineering: 'Engineers build gut-on-a-chip devices, microfluidic channels lined with living intestinal cells, to test drugs and study the microbiome. Tissue-engineered intestinal grafts are being developed for patients with short bowel syndrome, and swallowable capsule cameras already image the small intestine from the inside.',
      },
      quiz: [
        {
          question: 'Where does most nutrient absorption happen?',
          choices: ['The stomach', 'The small intestine', 'The large intestine', 'The esophagus'],
          answer: 1,
          explain: 'The small intestine finishes digestion and absorbs nearly all nutrients through its villi.',
        },
        {
          question: 'What are the tiny finger-like projections lining the small intestine called?',
          choices: ['Alveoli', 'Villi', 'Nephrons', 'Neurons'],
          answer: 1,
          explain: 'Villi vastly increase the surface area available for absorbing nutrients into the blood.',
        },
      ],
    },
    {
      id: 'large-intestine',
      name: 'Large Intestine',
      build() {
        const frame = tubeMesh([
          { x: -0.085, y: 0.92, z: 0.03 },
          { x: -0.085, y: 0.98, z: 0.025 },
          { x: -0.085, y: 1.045, z: 0.02 },
          { x: -0.03, y: 1.045, z: 0.02 },
          { x: 0.03, y: 1.045, z: 0.02 },
          { x: 0.085, y: 1.045, z: 0.02 },
          { x: 0.085, y: 0.98, z: 0.025 },
          { x: 0.085, y: 0.92, z: 0.03 },
          { x: 0.05, y: 0.9, z: 0.015 },
          { x: 0.01, y: 0.885, z: 0 },
        ], 0.017, '#b06a5e')
        const appendix = tubeMesh([
          { x: -0.085, y: 0.915, z: 0.032 },
          { x: -0.092, y: 0.898, z: 0.04 },
          { x: -0.096, y: 0.882, z: 0.045 },
        ], 0.005, '#b06a5e')
        return group(frame, appendix)
      },
      info: {
        function: 'The large intestine frames the coils of the small intestine and handles whatever is left after nutrient absorption. It reclaims water and salts, hosts trillions of gut bacteria that ferment leftover fiber, and compacts the residue into stool.',
        facts: [
          'It is about 1.5 meters long, shorter but wider than the small intestine.',
          'It is home to trillions of bacteria that make up most of your gut microbiome.',
          'The appendix is a small pouch attached to its first section, the cecum.',
        ],
        bioengineering: 'Microbiome engineering is a fast-growing field, with bacteria being designed as living biosensors and drug factories that work inside the colon. Practical devices are already in the clinic too: colonic stents reopen blocked sections, and smart capsules can sample gut contents as they travel through.',
      },
      quiz: [
        {
          question: 'What is the large intestine\'s main job?',
          choices: [
            'Absorbing most nutrients from food',
            'Producing bile for fat digestion',
            'Absorbing water and forming stool',
            'Secreting insulin into the blood',
          ],
          answer: 2,
          explain: 'By the time material reaches the colon, the main tasks left are reclaiming water and compacting waste.',
        },
        {
          question: 'Which structure hangs off the cecum, the first section of the large intestine?',
          choices: ['The gallbladder', 'The appendix', 'The pancreas', 'The duodenum'],
          answer: 1,
          explain: 'The appendix is a small finger-shaped pouch attached to the cecum in the lower right abdomen.',
        },
      ],
    },
  ],
}
