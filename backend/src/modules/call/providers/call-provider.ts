import { CallKind } from '../../../database/enums';

export const CALL_PROVIDER = Symbol('CALL_PROVIDER');

export interface JoinGrant {
  /** The address the app connects to. */
  url: string;
  /** Lets one person into one room, for a while. */
  token: string;
}

/** What happened in a room, as told by the provider's webhook. */
export interface ProviderEvent {
  type: 'participant_joined' | 'participant_left' | 'room_finished' | 'other';
  room: string | null;
  identity: string | null;
  at: Date;
  /** The provider's own name for the event, kept in the log. */
  name: string;
}

/**
 * The media service behind the calls. Only this file's implementation knows
 * the provider, so it can be changed without touching the call rules.
 */
export interface CallProvider {
  readonly configured: boolean;
  join(input: {
    room: string;
    identity: string;
    name: string;
    kind: CallKind;
  }): Promise<JoinGrant>;
  /** Throws when the request is not from the provider. */
  readEvent(rawBody: Buffer, authorization: string | undefined): ProviderEvent;
}
