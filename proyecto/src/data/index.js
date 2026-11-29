import { isSupabaseConfigured } from '../lib/supabase.js'
import { localStore } from './localStore.js'
import { supabaseStore } from './supabaseStore.js'

/** La app habla siempre con `store`; aquí se decide si es Supabase o el modo demo local. */
export const store = isSupabaseConfigured ? supabaseStore : localStore
export const isDemo = !isSupabaseConfigured
