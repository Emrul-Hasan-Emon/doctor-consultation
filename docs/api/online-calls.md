# Online calls

Audio and video calls for online consultations. The code is in
`backend/src/modules/call`. The media runs on LiveKit (cloud or self hosted);
this API only decides who may call whom, hands out short-lived room tokens and
keeps the log.

## Setup

Set `LIVEKIT_URL`, `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` (see
`backend/.env.example`) and point the LiveKit project's webhook at
`<API_URL>/call/webhook`. Without these the call routes answer 503 and the
rest of the API is not affected. Run `npm run migration:run` for the two new
tables, `call_session` and `call_event`.

## The flow

1. The appointment is in an ONLINE chamber and its status is IN_PROGRESS.
2. The doctor rings: `POST /api/doctor/call/appointment/:appointmentId`
   with `{ "kind": "AUDIO" | "VIDEO" }`. The answer holds the LiveKit `url` and
   a `token` for the doctor, who joins the room at once.
3. The patient's app asks `GET /api/patient/call/incoming` every few seconds
   (push notifications can replace this later) and shows the call.
4. The patient answers (`POST /api/patient/call/:id/answer`, returns their
   token) or rejects (`.../reject`).
5. The doctor can hang up while it rings (`POST /api/doctor/call/:id/cancel`)
   and ring again. A call nobody answers in 45 seconds (`CALL_RING_SECONDS`)
   becomes MISSED.
6. Either side hangs up with `POST .../:id/end`. After a dropped connection
   `POST .../:id/token` returns a fresh token for a call that is still on.

One appointment has many attempts but at most one live (RINGING or ANSWERED)
call; the database enforces it.

## Statuses

RINGING, ANSWERED, then one of REJECTED, CANCELLED, MISSED, ENDED, FAILED.
`endReason` says why: DOCTOR_HANGUP, PATIENT_HANGUP, PATIENT_REJECTED,
DOCTOR_CANCELLED, RING_TIMEOUT, DISCONNECTED, ERROR. `durationSeconds` is the
talk time, from answered to ended; ringing is not counted.

## The log

Every attempt is a `call_session` row and every step a `call_event` row
(INITIATED, TOKEN_ISSUED, ANSWERED, REJECTED, CANCELLED, MISSED, ENDED, and the
provider's PARTICIPANT_JOINED, PARTICIPANT_LEFT, ROOM_FINISHED). Read it with
`GET /api/doctor/call/appointment/:appointmentId` or the same path under
`/api/admin/call`: totals (attempts, answered, rejected, missed, cancelled,
total talk seconds) and each attempt with its timeline. Calls are not recorded.

## The webhook

`POST /api/call/webhook` is called by LiveKit, signed over the exact body. It
is the safety net: if an app crashes or loses its connection, the call is
still ended (DISCONNECTED) when everyone has left or the room is finished.
