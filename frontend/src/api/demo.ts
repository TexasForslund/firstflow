import { useMutation, useQuery } from '@tanstack/react-query'

import { api } from './client'
import type { components } from './schema'

export type DemoAccount = components['schemas']['DemoAccount']
export type DemoKey = DemoAccount['key']

/** Demokontona, eller null när demoläget är av (API:t svarar då 404). */
export function useDemoAccounts() {
  return useQuery({
    queryKey: ['demo'],
    queryFn: async (): Promise<DemoAccount[] | null> => {
      const { data, response } = await api.GET('/api/demo')
      if (!data) {
        if (response.status === 404) return null
        throw new Error(`Kunde inte hämta demokontona (${response.status})`)
      }
      return data.accounts
    },
    retry: false,
    staleTime: Infinity,
  })
}

/** Loggar in som ett demokonto och laddar om sidan på rollens startsida. */
export function useDemoLogin() {
  return useMutation({
    mutationFn: async (key: DemoKey) => {
      const { response } = await api.POST('/api/demo/login', { body: { key } })
      if (!response.ok) throw new Error(`Kunde inte byta konto (${response.status})`)
    },
    onSuccess: () => {
      // Ny inloggning: börja om från startsidan med tomma data.
      window.location.assign(import.meta.env.BASE_URL)
    },
  })
}
