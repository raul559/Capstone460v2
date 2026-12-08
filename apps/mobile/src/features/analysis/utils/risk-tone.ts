export type RiskTone = 'routine' | 'attention';

/**
 * Chooses how the risk pill is colored. Only an explicit low-risk result gets
 * the calm routine tone; every other value, including unknown or uncertain
 * ones, is styled as needing attention so it never reads as low risk.
 */
export function getRiskTone(riskScore: string): RiskTone {
  return riskScore === 'low_risk' ? 'routine' : 'attention';
}
