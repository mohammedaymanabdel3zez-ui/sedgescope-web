import { useParams } from 'react-router-dom'

/** The chosen field lives in the address, so a shared link opens the same field. */
export const fieldPath = (id: string) => `/dashboard/fields/${encodeURIComponent(id)}`
export const useFieldId = () => useParams().fieldId ?? ''
