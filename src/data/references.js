/**
 * Daftar referensi bersama. Setiap organ merujuk id di sini
 * lewat properti `references` pada file datanya.
 */
export const REFERENCES = {
  bodyparts3d: {
    title: 'BodyParts3D: 3D structure database for anatomical concepts (model 3D organ)',
    author: 'Mitsuhashi N, Fujieda K, Tamura T, Kawamoto S, Takagi T, Okubo K.',
    publisher: 'Nucleic Acids Research 37:D782–D785, 2009 · Data © DBCLS, CC BY-SA 2.1 Japan',
    url: 'https://doi.org/10.1093/nar/gkn613',
  },
  openstax: {
    title: 'Anatomy and Physiology 2e',
    author: 'Betts JG, Young KA, Wise JA, dkk.',
    publisher: 'OpenStax, Rice University, 2022',
    url: 'https://openstax.org/details/books/anatomy-and-physiology-2e',
  },
  guyton: {
    title: 'Guyton and Hall Textbook of Medical Physiology, 14th ed.',
    author: 'Hall JE, Hall ME.',
    publisher: 'Elsevier, 2021',
  },
  grays: {
    title: "Gray's Anatomy: The Anatomical Basis of Clinical Practice, 42nd ed.",
    author: 'Standring S (ed.).',
    publisher: 'Elsevier, 2021',
  },
  medlineplus: {
    title: 'MedlinePlus — Health Topics',
    author: 'U.S. National Library of Medicine',
    publisher: 'National Institutes of Health',
    url: 'https://medlineplus.gov/',
  },
  nhlbiHeart: {
    title: 'How the Heart Works',
    author: 'National Heart, Lung, and Blood Institute (NHLBI)',
    publisher: 'National Institutes of Health',
    url: 'https://www.nhlbi.nih.gov/health/heart',
  },
  whoCvd: {
    title: 'Cardiovascular diseases (CVDs) — Fact sheet',
    author: 'World Health Organization',
    publisher: 'WHO',
    url: 'https://www.who.int/news-room/fact-sheets/detail/cardiovascular-diseases-(cvds)',
  },
  whoCopd: {
    title: 'Chronic obstructive pulmonary disease (COPD) — Fact sheet',
    author: 'World Health Organization',
    publisher: 'WHO',
    url: 'https://www.who.int/news-room/fact-sheets/detail/chronic-obstructive-pulmonary-disease-(copd)',
  },
  niddkKidney: {
    title: 'Your Kidneys & How They Work',
    author: 'National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)',
    publisher: 'National Institutes of Health',
    url: 'https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work',
  },
  niddkLiver: {
    title: 'Liver Disease',
    author: 'National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)',
    publisher: 'National Institutes of Health',
    url: 'https://www.niddk.nih.gov/health-information/liver-disease',
  },
  niddkDigestive: {
    title: 'Your Digestive System & How It Works',
    author: 'National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)',
    publisher: 'National Institutes of Health',
    url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works',
  },
  niddkUlcer: {
    title: 'Peptic Ulcers (Stomach Ulcers)',
    author: 'National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)',
    publisher: 'National Institutes of Health',
    url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/peptic-ulcers-stomach-ulcers',
  },
  niddkPancreatitis: {
    title: 'Pancreatitis',
    author: 'National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK)',
    publisher: 'National Institutes of Health',
    url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/pancreatitis',
  },
  nindsBrain: {
    title: 'Brain Basics: Know Your Brain',
    author: 'National Institute of Neurological Disorders and Stroke (NINDS)',
    publisher: 'National Institutes of Health',
    url: 'https://www.ninds.nih.gov/health-information/public-education/brain-basics/brain-basics-know-your-brain',
  },
  nindsStroke: {
    title: 'Stroke',
    author: 'National Institute of Neurological Disorders and Stroke (NINDS)',
    publisher: 'National Institutes of Health',
    url: 'https://www.ninds.nih.gov/health-information/disorders/stroke',
  },
  azevedo2009: {
    title:
      'Equal numbers of neuronal and nonneuronal cells make the human brain an isometrically scaled-up primate brain',
    author: 'Azevedo FAC, Carvalho LRB, Grinberg LT, dkk.',
    publisher: 'Journal of Comparative Neurology 513(5):532–541, 2009',
  },
  nciColorectal: {
    title: 'Colorectal Cancer',
    author: 'National Cancer Institute (NCI)',
    publisher: 'National Institutes of Health',
    url: 'https://www.cancer.gov/types/colorectal',
  },
};

export function resolveReferences(ids = []) {
  return ids.map((id) => ({ id, ...REFERENCES[id] })).filter((r) => r.title);
}
