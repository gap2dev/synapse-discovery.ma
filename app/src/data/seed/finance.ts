import { l } from '../types'
import type { FinancialRecord } from '../types'

/**
 * ILLUSTRATIVE FINANCIAL COORDINATION DATA — NOT SYNAPSE FINANCIAL RECORDS.
 * All amounts are fictional MAD values used to demonstrate the interface.
 * Exact financial scope must be confirmed by Synapse (see Source Register / Q-003).
 */
export const financials: FinancialRecord[] = [
  // Yasmina Garden (illustrative)
  { id: 'f-y1', projectId: 'p-yasmina', category: 'permits', label: l('Land & permitting', 'Foncier & permis'), planned: 38_000_000, committed: 37_200_000, actual: 36_800_000, currency: 'MAD', status: 'paid' },
  { id: 'f-y2', projectId: 'p-yasmina', category: 'technical', label: l('Villa construction', 'Construction des villas'), planned: 210_000_000, committed: 118_400_000, actual: 62_300_000, currency: 'MAD', status: 'committed' },
  { id: 'f-y3', projectId: 'p-yasmina', category: 'technical', label: l('Hotel construction', 'Construction de l’hôtel'), planned: 120_000_000, committed: 41_500_000, actual: 8_700_000, currency: 'MAD', status: 'committed' },
  { id: 'f-y4', projectId: 'p-yasmina', category: 'design', label: l('Commercial centre', 'Centre commercial'), planned: 28_000_000, committed: 6_800_000, actual: 1_200_000, currency: 'MAD', status: 'planned' },
  { id: 'f-y5', projectId: 'p-yasmina', category: 'design', label: l('Leisure & landscape', 'Loisirs & paysage'), planned: 18_000_000, committed: 4_100_000, actual: 900_000, currency: 'MAD', status: 'planned' },
  { id: 'f-y6', projectId: 'p-yasmina', category: 'legal', label: l('Studies & coordination', 'Études & coordination'), planned: 12_000_000, committed: 9_600_000, actual: 7_800_000, currency: 'MAD', status: 'invoiced' },
  { id: 'f-y7', projectId: 'p-yasmina', category: 'finance', label: l('Contingency', 'Provision pour aléas'), planned: 24_000_000, committed: 0, actual: 0, currency: 'MAD', status: 'planned' },
  // Atlas Ridge (illustrative)
  { id: 'f-a1', projectId: 'p-atlas-ridge', category: 'permits', label: l('Land & permitting', 'Foncier & permis'), planned: 22_000_000, committed: 18_000_000, actual: 15_000_000, currency: 'MAD', status: 'invoiced' },
  { id: 'f-a2', projectId: 'p-atlas-ridge', category: 'technical', label: l('Residences construction', 'Construction des résidences'), planned: 96_000_000, committed: 42_000_000, actual: 12_000_000, currency: 'MAD', status: 'committed' },
  { id: 'f-a3', projectId: 'p-atlas-ridge', category: 'design', label: l('Clubhouse', 'Clubhouse'), planned: 14_000_000, committed: 3_000_000, actual: 500_000, currency: 'MAD', status: 'planned' },
  { id: 'f-a4', projectId: 'p-atlas-ridge', category: 'legal', label: l('Studies & design', 'Études & conception'), planned: 6_000_000, committed: 4_200_000, actual: 3_100_000, currency: 'MAD', status: 'invoiced' },
  // Medina Courtyard (illustrative)
  { id: 'f-m1', projectId: 'p-medina', category: 'permits', label: l('Property acquisition', 'Acquisition immobilière'), planned: 34_000_000, committed: 34_000_000, actual: 34_000_000, currency: 'MAD', status: 'paid' },
  { id: 'f-m2', projectId: 'p-medina', category: 'technical', label: l('Hotel construction', 'Construction de l’hôtel'), planned: 88_000_000, committed: 8_000_000, actual: 1_500_000, currency: 'MAD', status: 'planned' },
  { id: 'f-m3', projectId: 'p-medina', category: 'legal', label: l('Feasibility studies', 'Études de faisabilité'), planned: 5_000_000, committed: 3_800_000, actual: 2_900_000, currency: 'MAD', status: 'invoiced' },
  // Anfa Business Park (illustrative)
  { id: 'f-b1', projectId: 'p-anfa', category: 'technical', label: l('Construction', 'Construction'), planned: 165_000_000, committed: 158_000_000, actual: 151_000_000, currency: 'MAD', status: 'invoiced' },
  { id: 'f-b2', projectId: 'p-anfa', category: 'design', label: l('Fit-out', 'Aménagement'), planned: 22_000_000, committed: 18_000_000, actual: 15_000_000, currency: 'MAD', status: 'committed' },
  { id: 'f-b3', projectId: 'p-anfa', category: 'legal', label: l('Studies & supervision', 'Études & supervision'), planned: 9_000_000, committed: 9_000_000, actual: 8_500_000, currency: 'MAD', status: 'invoiced' },
  // Meridian demo tenant (illustrative)
  { id: 'f-md1', projectId: 'p-marina', category: 'permits', label: l('Land & permitting', 'Foncier & permis'), planned: 18_000_000, committed: 18_000_000, actual: 18_000_000, currency: 'MAD', status: 'paid' },
  { id: 'f-md2', projectId: 'p-marina', category: 'technical', label: l('Residences construction', 'Construction des résidences'), planned: 72_000_000, committed: 20_000_000, actual: 6_000_000, currency: 'MAD', status: 'committed' },
  { id: 'f-cf1', projectId: 'p-casa-finance', category: 'technical', label: l('Construction', 'Construction'), planned: 95_000_000, committed: 62_000_000, actual: 31_000_000, currency: 'MAD', status: 'committed' },
  { id: 'f-cf2', projectId: 'p-casa-finance', category: 'design', label: l('Fit-out', 'Aménagement'), planned: 18_000_000, committed: 6_000_000, actual: 1_200_000, currency: 'MAD', status: 'planned' },
  // Kasbah demo tenant (illustrative)
  { id: 'f-k1', projectId: 'p-kasbah', category: 'permits', label: l('Property acquisition', 'Acquisition immobilière'), planned: 26_000_000, committed: 26_000_000, actual: 26_000_000, currency: 'MAD', status: 'paid' },
  { id: 'f-k2', projectId: 'p-kasbah', category: 'technical', label: l('Resort construction', 'Construction du resort'), planned: 58_000_000, committed: 4_000_000, actual: 800_000, currency: 'MAD', status: 'planned' },
]
