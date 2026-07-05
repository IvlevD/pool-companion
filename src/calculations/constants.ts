// Every numeric default lives here, tagged by confidence:
//   STANDARD   - widely-cited pool-industry constant, safe as a default
//   ASSUMPTION - no verified Taylor K-2006 source found; placeholder pending
//                real-world calibration, always user-editable in Settings

// STANDARD: Taylor FAS-DPD titration, 25 mL sample -> 1 drop = 0.2 ppm chlorine
export const DEFAULT_DROP_FACTORS = {
  FC: 0.2,
  TC: 0.2,
  TA: 10,
  CH: 10,
} as const

// ASSUMPTION: no verified Taylor demand-table source; placeholder dose-per-drop
export const DEFAULT_ACID_DEMAND_OZ_PER_DROP_PER_10K_GAL = 1.5
export const DEFAULT_BASE_DEMAND_OZ_PER_DROP_PER_10K_GAL = 1.5

// STANDARD: commonly-cited pool industry defaults; vary by source/pool type, fully editable
export const DEFAULT_TARGET_RANGES = {
  FC: { min: 1, max: 4 },
  TC: { min: 1, max: 4 },
  TA: { min: 80, max: 120 },
  CH: { min: 200, max: 400 },
  pH: { min: 7.2, max: 7.8 },
  CYA: { min: 30, max: 50 },
  Clarity: { min: 8, max: 10 },
} as const

// STANDARD: liquid chlorine (10% strength) dosing rule of thumb - raising 1ppm
// FC in 10,000 gal takes ~13 fl oz of 10% sodium hypochlorite. Scales linearly
// with both volume and product strength.
export const CHLORINE_OZ_PER_PPM_PER_10K_GAL_AT_10PCT = 13

// STANDARD: baking soda (sodium bicarbonate) rule of thumb for raising TA
export const BAKING_SODA_LB_PER_10PPM_TA_PER_10K_GAL = 1.5

// STANDARD: calcium chloride rule of thumb for raising CH
export const CALCIUM_CHLORIDE_LB_PER_10PPM_CH_PER_10K_GAL = 1.25

// STANDARD: soda ash rule of thumb for raising pH (approximate - actual dose
// depends heavily on current TA, this is a starting-point constant)
export const SODA_ASH_OZ_PER_10K_GAL_PER_0_2_PH = 6

// ASSUMPTION: heuristic weather-driven daily drift coefficients, not derived
// from measured data - tunable, will need recalibration against real results.
// FC decays faster under UV (photodegradation) and heat (increased demand).
export const FC_PPM_LOSS_PER_UV_INDEX_PER_DAY = 0.03
// Rain dilutes the pool (rainwater has ~0 alkalinity), pulling TA down.
export const TA_PPM_LOSS_PER_FULL_RAIN_DAY = 2
// Rain + bather load both trend pH down slightly (CO2, sweat, dilution).
export const PH_LOSS_PER_FULL_RAIN_DAY = 0.05
// Hot weather increases evaporation, mildly concentrating dissolved minerals.
export const CH_PPM_GAIN_PER_DEGREE_ABOVE_85F = 0.5

// ASSUMPTION: heuristic same-day effect of an expected high-use day
export const HIGH_USE_DAY_FC_PPM_LOSS = 0.5
export const HIGH_USE_DAY_PH_LOSS = 0.05

// STANDARD: CDC "Healthy Swimming" guidance - minimum free chlorine needed to
// reliably inactivate germs in a pool
export const MIN_SAFE_FC_PPM = 1
// ASSUMPTION: common industry caution threshold, not a formal CDC limit -
// very high FC can still irritate skin/eyes and bleach swimwear
export const MAX_SAFE_FC_PPM = 10
// STANDARD: CDC / APSP guidance - pH outside this band irritates skin and
// eyes and reduces chlorine's disinfecting power
export const MIN_SAFE_PH = 7.0
export const MAX_SAFE_PH = 8.0
// STANDARD: CDC guidance - combined chlorine (chloramines) above this causes
// the "chlorine smell" and eye/respiratory irritation
export const MAX_SAFE_CC_PPM = 0.5
