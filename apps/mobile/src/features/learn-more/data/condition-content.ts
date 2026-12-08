
export type ConditionCode =
  | 'akiec'
  | 'bcc'
  | 'bkl'
  | 'df'
  | 'mel'
  | 'nv'
  | 'vasc';

export type ConditionContent = {
  code: ConditionCode;
  title: string;
  subtitle: string;
  overview: string;
  characteristics: string[];
  types: string[];
  causes: string;
  riskFactors: string[];
  whenToSeekCare: string;
};

export const conditionContent: Record<ConditionCode, ConditionContent> = {
  akiec: {
    code: 'akiec',
    title: 'Actinic Keratosis',
    subtitle: 'Actinic keratoses and intraepithelial carcinoma',
    overview:
      'Actinic keratoses are rough, scaly areas of skin caused by long-term ultraviolet (UV) exposure. Some lesions in this classification may represent squamous cell carcinoma in situ, also called Bowen disease. These changes should be assessed by a healthcare professional.',
    characteristics: [
      'Rough, dry, or scaly skin patches',
      'May feel like sandpaper',
      'Can appear pink, red, brown, or skin-colored',
      'Often develop on sun-exposed areas',
    ],
    types: [
      'Actinic keratosis',
      'Bowen disease (squamous cell carcinoma in situ)',
    ],
    causes:
      'Repeated exposure to ultraviolet radiation from sunlight or tanning devices can damage skin cells and cause abnormal growth.',
    riskFactors: [
      'Frequent or prolonged sun exposure',
      'History of sunburns',
      'Use of indoor tanning devices',
      'Older age',
      'Fair skin or a history of significant UV damage',
    ],
    whenToSeekCare:
      'Arrange a medical evaluation for persistent, changing, painful, bleeding, or thickened scaly patches. A clinician can determine whether treatment or a biopsy is needed.',
  },

  bcc: {
    code: 'bcc',
    title: 'Basal Cell Carcinoma',
    subtitle: 'A common type of skin cancer',
    overview:
      'Basal cell carcinoma (BCC) is a type of skin cancer that begins in basal cells in the outer layer of the skin. It often grows slowly and rarely spreads to distant parts of the body, but it can damage nearby tissue if left untreated.',
    characteristics: [
      'A shiny or pearly bump',
      'A sore that does not heal',
      'A flat, scaly, or slightly raised patch',
      'May bleed, crust, or develop visible blood vessels',
    ],
    types: [
      'Nodular basal cell carcinoma',
      'Superficial basal cell carcinoma',
      'Morpheaform (infiltrative) basal cell carcinoma',
    ],
    causes:
      'Most cases are associated with cumulative ultraviolet radiation exposure, which can damage the DNA of skin cells.',
    riskFactors: [
      'Long-term sun exposure',
      'History of sunburns or tanning bed use',
      'Fair skin',
      'Older age',
      'Previous skin cancer',
      'Certain immune-system conditions or treatments',
    ],
    whenToSeekCare:
      'Have a persistent, growing, bleeding, or non-healing skin spot evaluated. Early assessment and treatment can help prevent damage to surrounding tissue.',
  },

  bkl: {
    code: 'bkl',
    title: 'Benign Keratosis-Like Lesions',
    subtitle: 'A group of usually non-cancerous skin growths',
    overview:
      'Benign keratosis-like lesions are a group of skin growths that can resemble one another. This classification includes lesions such as seborrheic keratoses, solar lentigines, and lichen-planus-like keratoses. A visual classification alone cannot confirm that a lesion is harmless.',
    characteristics: [
      'May be tan, brown, gray, or darker',
      'Can have a rough, waxy, or scaly surface',
      'Some appear raised or stuck onto the skin',
      'Appearance varies depending on the lesion type',
    ],
    types: [
      'Seborrheic keratosis',
      'Solar lentigo (sun spot)',
      'Lichen-planus-like keratosis',
    ],
    causes:
      'The causes differ by lesion type. Aging, inherited tendencies, and cumulative sun exposure can contribute to the development of these growths.',
    riskFactors: [
      'Increasing age',
      'Family history of similar growths',
      'Long-term UV exposure, particularly for solar lentigines',
      'History of sun-related skin changes',
    ],
    whenToSeekCare:
      'Seek an evaluation if a spot changes in size, shape, or color, develops irregular borders, bleeds, itches persistently, or looks different from your other spots.',
  },

  df: {
    code: 'df',
    title: 'Dermatofibroma',
    subtitle: 'A common, usually harmless skin growth',
    overview:
      'A dermatofibroma is a firm, non-cancerous growth that develops in the skin. It commonly appears on the legs and may remain unchanged for years. A clinician can distinguish it from other skin conditions when necessary.',
    characteristics: [
      'Usually a small, firm bump',
      'Often pink, red-brown, or darker than surrounding skin',
      'Commonly found on the legs or arms',
      'May dimple inward when gently pinched from the sides',
    ],
    types: [
      'Common dermatofibroma',
      'Cellular dermatofibroma',
      'Aneurysmal dermatofibroma',
    ],
    causes:
      'The exact cause is not always known. Some dermatofibromas may develop after minor skin injuries, insect bites, or irritation.',
    riskFactors: [
      'More common in adults',
      'History of minor skin injuries or insect bites',
      'May occur more often in some individuals than others',
    ],
    whenToSeekCare:
      'Have a growth checked if it changes rapidly, becomes painful, bleeds, grows significantly, or does not have the typical appearance of a dermatofibroma.',
  },

  mel: {
    code: 'mel',
    title: 'Melanoma',
    subtitle: 'A serious form of skin cancer',
    overview:
      'Melanoma develops from pigment-producing cells called melanocytes. It can occur anywhere on the skin and may spread to other parts of the body if not detected and treated early. Prompt professional evaluation is important when melanoma is suspected.',
    characteristics: [
      'An existing mole that changes in appearance',
      'Asymmetry between the two halves of a spot',
      'Irregular or poorly defined borders',
      'Multiple or uneven colors',
      'A spot that changes in size, shape, or appearance',
    ],
    types: [
      'Superficial spreading melanoma',
      'Nodular melanoma',
      'Lentigo maligna melanoma',
      'Acral lentiginous melanoma',
    ],
    causes:
      'Melanoma develops when melanocytes acquire changes that cause uncontrolled cell growth. UV exposure contributes to many cases, although melanoma can also occur in areas with limited sun exposure.',
    riskFactors: [
      'History of intense sun exposure or sunburns',
      'Indoor tanning',
      'Many moles or atypical moles',
      'Personal or family history of melanoma',
      'Fair skin or a tendency to burn',
      'Weakened immune system',
    ],
    whenToSeekCare:
      'Seek prompt medical evaluation for a new or changing spot, especially one that follows the ABCDE warning signs: Asymmetry, Border irregularity, Color variation, Diameter changes, and Evolving appearance. Do not wait for a spot to become painful.',
  },

  nv: {
    code: 'nv',
    title: 'Melanocytic Nevi',
    subtitle: 'Commonly known as moles',
    overview:
      'Melanocytic nevi are common skin growths formed by groups of pigment-producing cells. Most ordinary moles are harmless, but changes in a mole should be assessed because some concerning skin conditions can resemble a mole.',
    characteristics: [
      'Often round or oval',
      'May be flat or raised',
      'Can range from light brown to dark brown or other skin tones',
      'Usually have a relatively consistent appearance',
      'May be present from birth or develop over time',
    ],
    types: [
      'Common acquired melanocytic nevi',
      'Congenital melanocytic nevi',
      'Atypical (dysplastic) nevi',
      'Junctional, compound, and intradermal nevi',
    ],
    causes:
      'Moles develop when melanocytes grow in clusters. Genetics, age, and sun exposure can influence their number and appearance.',
    riskFactors: [
      'Family history of numerous moles',
      'Sun exposure and sunburns',
      'Fair skin',
      'Having many or atypical moles',
      'Personal or family history of melanoma',
    ],
    whenToSeekCare:
      'Have a mole checked if it changes in size, shape, or color, develops irregular borders, bleeds, itches persistently, or looks noticeably different from your other moles.',
  },

  vasc: {
    code: 'vasc',
    title: 'Vascular Lesions',
    subtitle: 'Growths involving blood vessels',
    overview:
      'Vascular lesions are skin marks or growths involving blood vessels. This classification can include angiomas, angiokeratomas, and pyogenic granulomas. Their appearance and behavior vary depending on the specific type.',
    characteristics: [
      'May appear red, purple, blue, or dark',
      'Can be flat or raised',
      'Some have a smooth surface while others appear rough',
      'Some vascular growths bleed easily',
    ],
    types: [
      'Cherry angioma',
      'Angiokeratoma',
      'Pyogenic granuloma',
    ],
    causes:
      'Causes vary by lesion type. Some involve enlarged small blood vessels, while others may develop following irritation, injury, or changes in blood vessel growth.',
    riskFactors: [
      'Increasing age for some angiomas',
      'Genetic or inherited tendencies',
      'Skin irritation or minor injury for some lesions',
      'Individual medical and skin history',
    ],
    whenToSeekCare:
      'Seek medical advice for a lesion that grows quickly, bleeds repeatedly, becomes painful, changes appearance, or does not heal. Persistent bleeding should be evaluated.',
  },
};

export function getConditionContent(
  code: string,
): ConditionContent | undefined {
  const normalizedCode = code.trim().toLowerCase() as ConditionCode;
  return conditionContent[normalizedCode];
}
