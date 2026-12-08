export type AboutPart = {
  title: string;
  description: string;
};

export type SupportedClassification = {
  code: string;
  name: string;
};

export const ABOUT_INTRO =
  'SkinAI is an educational skin-analysis application designed to provide preliminary information about skin lesions through artificial intelligence and an expert-system approach.';

export const ABOUT_PARTS: readonly AboutPart[] = [
  {
    title: 'Part I: Image Analysis',
    description:
      'The first part uses an AI image-classification model to analyze an uploaded skin image and identify possible skin-lesion categories. It provides prediction results and supporting information to help users understand the analysis.',
  },
  {
    title: 'Part II: Expert System',
    description:
      'The second part is designed to use follow-up questions and expert-system logic to provide additional context about a skin concern. This feature is still under development.',
  },
];

/** Display copy for the seven categories the image model recognizes. Not used for class mapping. */
export const SUPPORTED_CLASSIFICATIONS: readonly SupportedClassification[] = [
  { code: 'AKIEC', name: 'Actinic keratoses and related lesions' },
  { code: 'BCC', name: 'Basal cell carcinoma' },
  { code: 'BKL', name: 'Benign keratosis-like lesions' },
  { code: 'DF', name: 'Dermatofibroma' },
  { code: 'MEL', name: 'Melanoma' },
  { code: 'NV', name: 'Melanocytic nevi (moles)' },
  { code: 'VASC', name: 'Vascular lesions' },
];

export const ABOUT_DISCLAIMER =
  'SkinAI is an educational and screening-support tool. It does not provide a medical diagnosis and cannot replace advice, examination, or treatment from a qualified healthcare professional. Always consult a healthcare professional about concerning skin changes.';
