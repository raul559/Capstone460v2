/** One prediction as the result cards show it: a class code and its probability (0 to 1). */
export type DisplayPrediction = {
  label: string;
  confidence: number;
};
