/** What a staff document is. Only the national ID is required. */
export enum StaffMediaType {
  NID = 'NID',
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
