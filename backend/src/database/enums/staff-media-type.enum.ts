/** What a staff document is. Only the national ID (both sides) is required. */
export enum StaffMediaType {
  NID_FRONT = 'NID_FRONT',
  NID_BACK = 'NID_BACK',
  SSC = 'SSC',
  HSC = 'HSC',
  OTHER = 'OTHER',
}

/** The kind of file, worked out from its first bytes. */
export enum MediaKind {
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  PDF = 'PDF',
  DOC = 'DOC',
}
