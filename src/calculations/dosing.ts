import type { TestSession } from '../types/testEntry'
import type { AppSettings, TargetRange } from '../types/settings'
import type { ChemicalInventoryItem } from '../types/inventory'
import { round2 } from '../utils/format'
import {
  CHLORINE_OZ_PER_PPM_PER_10K_GAL_AT_10PCT,
  BAKING_SODA_LB_PER_10PPM_TA_PER_10K_GAL,
  CALCIUM_CHLORIDE_LB_PER_10PPM_CH_PER_10K_GAL,
  SODA_ASH_OZ_PER_10K_GAL_PER_0_2_PH,
} from './constants'

export interface Recommendation {
  parameter: 'FC' | 'TA' | 'CH' | 'pH' | 'CYA'
  text: string
  amount?: number
  unit?: string
  confidence: 'standard' | 'assumption'
}

const OZ_TO_GRAMS = 28.3495
const LB_TO_GRAMS = 453.592

function ozToGrams(oz: number): number {
  return round2(oz * OZ_TO_GRAMS)
}

function lbToGrams(lb: number): number {
  return round2(lb * LB_TO_GRAMS)
}

// STANDARD: liquid chlorine dose, scaled by volume and product strength
export function chlorineDoseOz(
  currentFC: number,
  targetFC: number,
  gallons: number,
  productStrengthPercent = 10,
): number {
  const deficit = targetFC - currentFC
  if (deficit <= 0) return 0
  return round2(deficit * (gallons / 10_000) * CHLORINE_OZ_PER_PPM_PER_10K_GAL_AT_10PCT * (10 / productStrengthPercent))
}

// STANDARD: baking soda dose to raise TA
export function sodiumBicarbonateForTA(currentTA: number, targetTA: number, gallons: number): number {
  const deficit = targetTA - currentTA
  if (deficit <= 0) return 0
  return round2((deficit / 10) * (gallons / 10_000) * BAKING_SODA_LB_PER_10PPM_TA_PER_10K_GAL)
}

// STANDARD: calcium chloride dose to raise CH
export function calciumChlorideForCH(currentCH: number, targetCH: number, gallons: number): number {
  const deficit = targetCH - currentCH
  if (deficit <= 0) return 0
  return round2((deficit / 10) * (gallons / 10_000) * CALCIUM_CHLORIDE_LB_PER_10PPM_CH_PER_10K_GAL)
}

// ASSUMPTION: pH dosing is highly TA-dependent - this is a rough starting point
export function sodaAshForPH(currentPH: number, targetPH: number, gallons: number): number {
  const deficit = targetPH - currentPH
  if (deficit <= 0) return 0
  return round2((deficit / 0.2) * (gallons / 10_000) * SODA_ASH_OZ_PER_10K_GAL_PER_0_2_PH)
}

// ASSUMPTION: no verified Taylor demand table - see settings.demandFactors
export function acidDoseFromDemand(acidDemandDrops: number, gallons: number, ozPerDropPer10kGal: number): number {
  return round2(acidDemandDrops * ozPerDropPer10kGal * (gallons / 10_000))
}

export function baseDoseFromDemand(baseDemandDrops: number, gallons: number, ozPerDropPer10kGal: number): number {
  return round2(baseDemandDrops * ozPerDropPer10kGal * (gallons / 10_000))
}

function findChlorineStrength(inventory: ChemicalInventoryItem[]): number {
  const product = inventory.find((i) => i.category === 'chlorine' && i.concentrationPercent)
  return product?.concentrationPercent ?? 10
}

function inRange(value: number, range: TargetRange): 'low' | 'high' | 'ok' {
  if (value < range.min) return 'low'
  if (value > range.max) return 'high'
  return 'ok'
}

export function getRecommendations(
  latestSession: TestSession,
  settings: AppSettings,
  inventory: ChemicalInventoryItem[],
): Recommendation[] {
  const recommendations: Recommendation[] = []
  const gallons = settings.pool.volumeGallons
  const readings = Object.fromEntries(latestSession.readings.map((r) => [r.parameter, r.computedPpm]))

  const fc = readings.FC
  if (fc !== undefined) {
    const status = inRange(fc, settings.targetRanges.FC)
    if (status === 'low') {
      const strength = findChlorineStrength(inventory)
      const amount = chlorineDoseOz(fc, settings.targetRanges.FC.max, gallons, strength)
      recommendations.push({
        parameter: 'FC',
        text: `Add liquid chlorine (${strength}%) to raise FC from ${fc} to ${settings.targetRanges.FC.max} ppm`,
        amount: ozToGrams(amount),
        unit: 'g',
        confidence: 'standard',
      })
    }
  }

  const ta = readings.TA
  if (ta !== undefined) {
    const status = inRange(ta, settings.targetRanges.TA)
    if (status === 'low') {
      const amount = sodiumBicarbonateForTA(ta, settings.targetRanges.TA.max, gallons)
      recommendations.push({
        parameter: 'TA',
        text: `Add baking soda to raise TA from ${ta} to ${settings.targetRanges.TA.max} ppm`,
        amount: lbToGrams(amount),
        unit: 'g',
        confidence: 'standard',
      })
    } else if (status === 'high') {
      recommendations.push({
        parameter: 'TA',
        text: `TA is above target - lowering it needs the acid/aeration technique, not a simple dose`,
        confidence: 'assumption',
      })
    }
  }

  const ch = readings.CH
  if (ch !== undefined) {
    const status = inRange(ch, settings.targetRanges.CH)
    if (status === 'low') {
      const amount = calciumChlorideForCH(ch, settings.targetRanges.CH.max, gallons)
      recommendations.push({
        parameter: 'CH',
        text: `Add calcium chloride to raise CH from ${ch} to ${settings.targetRanges.CH.max} ppm`,
        amount: lbToGrams(amount),
        unit: 'g',
        confidence: 'standard',
      })
    } else if (status === 'high') {
      recommendations.push({
        parameter: 'CH',
        text: `CH is above target - lowering it needs a partial drain and refill`,
        confidence: 'assumption',
      })
    }
  }

  const ph = readings.pH
  if (ph !== undefined) {
    const status = inRange(ph, settings.targetRanges.pH)
    if (status === 'low') {
      if (latestSession.baseDemandDrops) {
        const amount = baseDoseFromDemand(
          latestSession.baseDemandDrops,
          gallons,
          settings.demandFactors.baseDemandOzSodaAshPerDropPer10kGal,
        )
        recommendations.push({
          parameter: 'pH',
          text: `Add soda ash to raise pH from ${ph}, based on your base demand test`,
          amount: ozToGrams(amount),
          unit: 'g',
          confidence: 'assumption',
        })
      } else {
        const amount = sodaAshForPH(ph, settings.targetRanges.pH.max, gallons)
        recommendations.push({
          parameter: 'pH',
          text: `Add soda ash to raise pH from ${ph} to ${settings.targetRanges.pH.max} - run a base demand test for a more precise dose`,
          amount: ozToGrams(amount),
          unit: 'g',
          confidence: 'assumption',
        })
      }
    } else if (status === 'high') {
      if (latestSession.acidDemandDrops) {
        const amount = acidDoseFromDemand(
          latestSession.acidDemandDrops,
          gallons,
          settings.demandFactors.acidDemandOzMuriaticPerDropPer10kGal,
        )
        recommendations.push({
          parameter: 'pH',
          text: `Add muriatic acid to lower pH from ${ph}, based on your acid demand test`,
          amount: ozToGrams(amount),
          unit: 'g',
          confidence: 'assumption',
        })
      } else {
        recommendations.push({
          parameter: 'pH',
          text: `pH is above target - run an acid demand test for a precise dose`,
          confidence: 'assumption',
        })
      }
    }
  }

  const cya = readings.CYA
  if (cya !== undefined) {
    const status = inRange(cya, settings.targetRanges.CYA)
    if (status === 'low') {
      recommendations.push({
        parameter: 'CYA',
        text: `CYA is below target - add stabilizer (cyanuric acid)`,
        confidence: 'assumption',
      })
    } else if (status === 'high') {
      recommendations.push({
        parameter: 'CYA',
        text: `CYA is above target - lowering it needs a partial drain and refill`,
        confidence: 'assumption',
      })
    }
  }

  return recommendations
}
