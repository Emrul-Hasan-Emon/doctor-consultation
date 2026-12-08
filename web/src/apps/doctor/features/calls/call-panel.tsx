"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Room } from "livekit-client";
import { Mic, MicOff, Phone, PhoneOff, Video, VideoOff } from "lucide-react";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { PanelCard } from "@/shared/ui/panel-card";
import { useToast } from "@/shared/ui/toast";
import { api, errorMessage } from "@/apps/doctor/lib/api";
import { callLogKey } from "./call-log";
import {
  CALL_STATUS_LABEL,
  clock,
  type CallJoin,
  type CallKind,
  type CallLog,
  type CallSession,
  type CallStatus,
} from "@/shared/calls/types";

const LIVE: CallStatus[] = ["RINGING", "ANSWERED"];

/** Seconds from an ISO time to now, never below zero. */
const since = (iso: string, now: number) =>
  (now - new Date(iso).getTime()) / 1000;

/**
 * The doctor's side of a call: ring the patient, wait, talk, hang up, ring
 * again. The server is the source of truth for the state; this page asks it
 * every two seconds while a call is live.
 */
export function CallPanel({
  appointmentId,
  patientName,
  status,
}: {
  appointmentId: number;
  patientName: string;
  /** Appointment status: calls are only possible while it is in progress. */
  status: string;
}) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [join, setJoin] = useState<CallJoin | null>(null);
  const [starting, setStarting] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [last, setLast] = useState<CallSession | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const room = useRef<Room | null>(null);
  const remote = useRef<HTMLDivElement>(null);
  const local = useRef<HTMLVideoElement>(null);
  // The doctor's own camera, attached to the preview once that is on screen.
  const camera = useRef<{ attach: (el: HTMLVideoElement) => unknown } | null>(
    null,
  );
  const refreshLog = () =>
    queryClient.invalidateQueries({ queryKey: callLogKey(appointmentId) });

  // While a call is live, follow it on the server.
  const live = useQuery({
    queryKey: callLogKey(appointmentId),
    queryFn: () => api<CallLog>(`doctor/call/appointment/${appointmentId}`),
    refetchInterval: (query) => {
      const current = query.state.data?.calls.find(
        (c) => c.id === join?.session.id,
      );
      return join && (!current || LIVE.includes(current.status)) ? 2000 : false;
    },
  });
  const session: CallSession | null =
    live.data?.calls.find((c) => c.id === join?.session.id) ??
    join?.session ??
    null;

  // The call ended on its own: the patient turned it down, nobody answered, or
  // they hung up. The page then shows how it ended and offers to call again.
  const finished =
    join && session && !LIVE.includes(session.status) ? session : null;
  const active = join && !finished;

  useEffect(() => {
    if (local.current && camera.current) camera.current.attach(local.current);
  });

  const hangUpMedia = () => {
    camera.current = null;
    room.current?.disconnect();
    room.current = null;
    remote.current?.replaceChildren();
  };
  useEffect(() => {
    if (finished) hangUpMedia();
  }, [finished]);

  // Closing the tab or leaving the page must not leave the patient ringing:
  // hang up with a request that survives the page going away.
  const open = useRef<string | null>(null);
  useEffect(() => {
    open.current =
      active && session
        ? `doctor/call/${session.id}/${session.status === "ANSWERED" ? "end" : "cancel"}`
        : null;
  });
  useEffect(() => {
    const hangUpNow = () => {
      if (!open.current) return;
      void fetch(`/doctor/api/backend/${open.current}`, {
        method: "POST",
        keepalive: true,
      }).catch(() => undefined);
      open.current = null;
    };
    window.addEventListener("pagehide", hangUpNow);
    return () => {
      window.removeEventListener("pagehide", hangUpNow);
      hangUpNow();
      room.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active]);

  const connect = async (grant: CallJoin) => {
    const { Room, RoomEvent, Track } = await import("livekit-client");
    const next = new Room({ adaptiveStream: true, dynacast: true });
    next.on(RoomEvent.TrackSubscribed, (track) => {
      const element = track.attach();
      element.className = "h-full w-full object-cover";
      remote.current?.append(element);
    });
    next.on(RoomEvent.TrackUnsubscribed, (track) =>
      track.detach().forEach((el) => el.remove()),
    );
    await next.connect(grant.url, grant.token);
    room.current = next;
    await next.localParticipant.setMicrophoneEnabled(true);
    if (grant.session.kind === "VIDEO") {
      await next.localParticipant.setCameraEnabled(true);
      camera.current =
        next.localParticipant.getTrackPublication(Track.Source.Camera)?.track ??
        null;
    }
  };

  const start = async (kind: CallKind) => {
    setStarting(true);
    setLast(null);
    setJoin(null);
    setMuted(false);
    setCameraOff(false);
    let grant: CallJoin | null = null;
    try {
      // Ask for the microphone (and camera) first, so the patient is never
      // rung when the doctor could not be heard.
      const probe = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: kind === "VIDEO",
      });
      probe.getTracks().forEach((t) => t.stop());
      grant = await api<CallJoin>(`doctor/call/appointment/${appointmentId}`, {
        method: "POST",
        body: { kind },
      });
      await connect(grant);
      setJoin(grant);
      await refreshLog();
    } catch (e) {
      hangUpMedia();
      if (grant) {
        // Rung, but never got into the room: do not leave the patient ringing.
        await api(`doctor/call/${grant.session.id}/cancel`, {
          method: "POST",
        }).catch(() => undefined);
        await refreshLog();
      }
      toast.error(
        e instanceof DOMException
          ? "Allow the microphone (and camera) in your browser to call"
          : errorMessage(e),
      );
    } finally {
      setStarting(false);
    }
  };

  const hangUp = useMutation({
    mutationFn: () =>
      api<CallSession>(
        `doctor/call/${join!.session.id}/${session?.status === "ANSWERED" ? "end" : "cancel"}`,
        { method: "POST" },
      ),
    onSuccess: async (done) => {
      hangUpMedia();
      setLast(done);
      setJoin(null);
      await refreshLog();
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const toggleMic = async () => {
    await room.current?.localParticipant.setMicrophoneEnabled(muted);
    setMuted(!muted);
  };
  const toggleCamera = async () => {
    await room.current?.localParticipant.setCameraEnabled(cameraOff);
    setCameraOff(!cameraOff);
  };

  if (!["CONFIRMED", "IN_PROGRESS", "ON_HOLD"].includes(status)) return null;
  const ready = status === "IN_PROGRESS";
  const shown = finished ?? last;
  const ringing = session?.status === "RINGING";
  const answered = session?.status === "ANSWERED";
  const video = join?.session.kind === "VIDEO";

  return (
    <PanelCard
      icon={Phone}
      title="Online call"
      description={
        answered
          ? "You are on the call."
          : ringing
            ? "Ringing the patient."
            : "Talk to the patient from here."
      }
      bodyClassName="p-5"
    >
      <>
        {!active && (
          <div className="flex flex-wrap items-center gap-3">
            <Button
              disabled={!ready}
              loading={starting}
              onClick={() => start("AUDIO")}
            >
              <Phone className="size-4" aria-hidden />
              Audio call
            </Button>
            <Button
              variant="secondary"
              disabled={!ready || starting}
              onClick={() => start("VIDEO")}
            >
              <Video className="size-4" aria-hidden />
              Video call
            </Button>
            {!ready && (
              <p className="text-sm text-zinc-500">
                {status === "ON_HOLD"
                  ? "Resume the consultation to call the patient."
                  : "Start the consultation, then you can call the patient."}
              </p>
            )}
            {shown && (
              <p role="status" className="text-sm text-zinc-600">
                Last call: {CALL_STATUS_LABEL[shown.status]}
                {shown.durationSeconds > 0 &&
                  `, ${clock(shown.durationSeconds)}`}
                . You can call again.
              </p>
            )}
          </div>
        )}

        {active && video && (
          <div className="relative h-[min(72vh,640px)] min-h-80 overflow-hidden rounded-2xl bg-zinc-900 shadow-lift">
            {/* The patient's picture and sound are attached here. */}
            <div
              ref={remote}
              className="absolute inset-0 [&>video]:size-full"
            />
            {/* Your own picture: behind the ringing screen, then a small corner view. */}
            <video
              ref={local}
              muted
              playsInline
              className={
                answered
                  ? "absolute bottom-24 right-4 z-10 h-28 w-40 -scale-x-100 rounded-xl border-2 border-white/40 bg-zinc-800 object-cover shadow-lg sm:h-36 sm:w-52"
                  : "absolute inset-0 size-full -scale-x-100 object-cover opacity-40"
              }
            />
            {!answered && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 text-white">
                <Avatar
                  name={patientName}
                  className="size-24 rounded-full text-3xl ring-4 ring-white/20"
                />
                <p className="text-xl font-semibold">{patientName}</p>
                <p className="text-sm text-white/75" role="status">
                  {ringing
                    ? `Calling... ${Math.max(0, Math.ceil(-since(join.session.ringingUntil, now)))}s left`
                    : "Connecting..."}
                </p>
              </div>
            )}
            <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-linear-to-b from-black/60 to-transparent p-4 text-white">
              <p className="truncate text-sm font-semibold">{patientName}</p>
              {answered && session?.answeredAt && (
                <span className="rounded-full bg-black/50 px-3 py-1 text-xs font-semibold tabular-nums">
                  {clock(since(session.answeredAt, now))}
                </span>
              )}
            </div>
            <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center gap-4 bg-linear-to-t from-black/70 to-transparent px-4 pb-5 pt-12">
              {answered && (
                <button
                  type="button"
                  onClick={toggleMic}
                  aria-label={muted ? "Unmute" : "Mute"}
                  title={muted ? "Unmute" : "Mute"}
                  className={`grid size-12 cursor-pointer place-items-center rounded-full text-white backdrop-blur transition-colors ${muted ? "bg-white/90 text-zinc-900" : "bg-white/20 hover:bg-white/30"}`}
                >
                  {muted ? (
                    <MicOff className="size-5" aria-hidden />
                  ) : (
                    <Mic className="size-5" aria-hidden />
                  )}
                </button>
              )}
              {answered && (
                <button
                  type="button"
                  onClick={toggleCamera}
                  aria-label={cameraOff ? "Camera on" : "Camera off"}
                  title={cameraOff ? "Camera on" : "Camera off"}
                  className={`grid size-12 cursor-pointer place-items-center rounded-full text-white backdrop-blur transition-colors ${cameraOff ? "bg-white/90 text-zinc-900" : "bg-white/20 hover:bg-white/30"}`}
                >
                  {cameraOff ? (
                    <VideoOff className="size-5" aria-hidden />
                  ) : (
                    <Video className="size-5" aria-hidden />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={() => hangUp.mutate()}
                disabled={hangUp.isPending}
                aria-label={ringing ? "Cancel call" : "End call"}
                title={ringing ? "Cancel call" : "End call"}
                className="grid h-12 w-16 cursor-pointer place-items-center rounded-full bg-red-600 text-white shadow-lg transition-colors hover:bg-red-700 disabled:opacity-60"
              >
                <PhoneOff className="size-5" aria-hidden />
              </button>
            </div>
          </div>
        )}

        {active && !video && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 rounded-2xl bg-zinc-50 p-4">
              {/* The patient's sound is attached here. */}
              <div ref={remote} className="hidden" />
              <Avatar name={patientName} className="size-14 rounded-2xl" />
              <div>
                <p className="font-semibold text-zinc-900">{patientName}</p>
                <p className="text-sm text-zinc-500" role="status">
                  {ringing
                    ? `Calling... ${Math.max(0, Math.ceil(-since(join.session.ringingUntil, now)))}s left`
                    : answered && session?.answeredAt
                      ? clock(since(session.answeredAt, now))
                      : "Connecting..."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {answered && (
                <Button variant="secondary" onClick={toggleMic}>
                  {muted ? (
                    <MicOff className="size-4" aria-hidden />
                  ) : (
                    <Mic className="size-4" aria-hidden />
                  )}
                  {muted ? "Unmute" : "Mute"}
                </Button>
              )}
              <Button
                variant="danger"
                loading={hangUp.isPending}
                onClick={() => hangUp.mutate()}
              >
                <PhoneOff className="size-4" aria-hidden />
                {ringing ? "Cancel call" : "End call"}
              </Button>
            </div>
          </div>
        )}
      </>
    </PanelCard>
  );
}
