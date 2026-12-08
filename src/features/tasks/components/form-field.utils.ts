/** Id of a field's error message element (referenced by aria-describedby). */
export const fieldErrorId = (id: string) => `${id}-error`

export const fieldDescribedBy = (id: string, error?: string) => (error ? fieldErrorId(id) : undefined)
