/** Where an appointment's payment stands. */
export enum PaymentStatus {
  /** Nothing has been received yet (cash at the chamber, or a failed online try). */
  DUE = 'DUE',
  PAID = 'PAID',
  /** A paid appointment was cancelled: the money is owed back. */
  REFUND_DUE = 'REFUND_DUE',
}

export enum PaymentMethod {
  /** Paid in person at the chamber. */
  CASH = 'CASH',
  /** Mobile financial service: bKash, Nagad, Rocket... */
  MFS = 'MFS',
  BANK = 'BANK',
  CARD = 'CARD',
}

/** What a chamber lets its patients do about payment when they book. */
export enum ChamberPaymentMode {
  /** Pay at the chamber only. */
  CASH_ONLY = 'CASH_ONLY',
  /** Pay at the chamber, or online in advance. */
  CASH_OR_ADVANCE = 'CASH_OR_ADVANCE',
  /** A patient must pay online before the booking is confirmed. */
  ADVANCE_ONLY = 'ADVANCE_ONLY',
}

/** What happened to a payment, one entry per event in its history. */
export enum PaymentEvent {
  CREATED = 'CREATED',
  MARKED_PAID = 'MARKED_PAID',
  REVERTED_TO_DUE = 'REVERTED_TO_DUE',
  GATEWAY_INITIATED = 'GATEWAY_INITIATED',
  GATEWAY_PAID = 'GATEWAY_PAID',
  GATEWAY_FAILED = 'GATEWAY_FAILED',
  /** A gateway told us again about something already settled. */
  GATEWAY_DUPLICATE = 'GATEWAY_DUPLICATE',
  REFUND_DUE = 'REFUND_DUE',
  EXPIRED = 'EXPIRED',
}
