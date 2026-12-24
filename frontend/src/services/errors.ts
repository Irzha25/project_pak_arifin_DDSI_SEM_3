export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}
export const errMsg = (e: unknown) => (e instanceof Error ? e.message : 'Terjadi kendala. Coba lagi.')
