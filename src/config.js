/**
 * General Spot Me settings.
 * Change the symbol and locale if you prefer another currency or number format.
 */
export const APP_NAME = 'Spot Me'
export const APP_TAGLINE = 'Cuentas claras, sin enredos.'

export const CURRENCY_SYMBOL = '$'
export const LOCALE = 'es-CO'

/** Legacy localStorage key (before auth). Migrated once to the first signed-in user. */
export const STORAGE_KEY = 'spot-me:debtors:v1'

/** Per-user localStorage keys: `${USER_STORAGE_PREFIX}${encodeURIComponent(userId)}`. */
export const USER_STORAGE_PREFIX = 'spot-me:debtors:user:'

/** Remembers which user claimed the legacy data so it is never migrated twice. */
export const LEGACY_STORAGE_OWNER_KEY = 'spot-me:debtors:legacy-owner:v1'
