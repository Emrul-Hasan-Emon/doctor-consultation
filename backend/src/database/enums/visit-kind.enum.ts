/** What a booking is for. The patient chooses it; it decides the fee. */
export enum VisitKind {
  CONSULTATION = 'CONSULTATION',
  /** Showing test reports after a consultation. */
  REPORT = 'REPORT',
}
