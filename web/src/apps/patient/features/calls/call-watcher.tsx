"use client";

import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Room } from "livekit-client";
import { Mic, MicOff, Phone, PhoneOff, Video, VideoOff } from "lucide-react";
import { Avatar } from "@/shared/ui/avatar";
import { useToast } from "@/shared/ui/toast";
import { api, errorMessage } from "@/apps/patient/lib/api";
import { clock, type CallJoin, type CallSession } from "@/shared/calls/types";
import { useT } from "@/shared/i18n/translate";

interface IncomingCall extends CallSession {
  doctorName: string;
}

const round =
  "grid size-12 cursor-pointer place-items-center rounded-full text-white backdrop-blur transition-colors";

/**
 * Sits in the portal. While the page is open it asks the server every few
 * seconds whether a doctor is calling, and shows the call over the page: answer
 * or decline, then the call itself. Ringing a closed tab needs push messages,
 * which come later.
 */
export function CallWatcher() {
  const t = useT();
  const toast = useToast();
  const [join, setJoin] = useState<CallJoin | null>(null);
  const [name, setName] = useState("");
  const [working, setWorking] = useState(false);
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  /** Calls already dealt with, so a declined call that still rings stays away. */
  const [seen, setSeen] = useState<number[]>([]);
  const room = useRef<Room | null>(null);
  const remote = useRef<HTMLDivElement>(null);
  const local = useRef<HTMLVideoElement>(null);
  const camera = useRef<{ attach: (el: HTMLVideoElement) => unknown } | null>(
    null,
  );

  const incoming = useQuery({
    queryKey: ["calls", "incoming"],
    queryFn: () => api<IncomingCall[]>("patient/call/incoming"),
    refetchInterval: 3000,
    refetchIntervalInBackground: false,
    retry: false,
    enabled: !join,
  });
  const ringing = join
    ? undefined
    : incoming.data?.find((c) => !seen.includes(c.id));

  useEffect(() => {
    if (local.current && camera.current) camera.current.attach(local.current);
  });
  useEffect(() => {
    if (!join) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [join]);

  const leaveRoom = () => {
    camera.current = null;
    room.current?.disconnect();
    room.current = null;
    remote.current?.replaceChildren();
    setJoin(null);
    setMuted(false);
    setCameraOff(false);
  };

  // Closing the tab must not leave the doctor on a call nobody is on.
  const open = useRef<number | null>(null);
  useEffect(() => {
    open.current = join?.session.id ?? null;
  });
  useEffect(() => {
    const hangUpNow = () => {
      if (open.current === null) return;
      void fetch(`/patient/api/backend/patient/call/${open.current}/end`, {
        method: "POST",
        keepalive: true,
      }).catch(() => undefined);
      open.current = null;
    };
    window.addEventListener("pagehide", hangUpNow);
    return () => {
      window.removeEventListener("pagehide", hangUpNow);
      room.current?.disconnect();
    };
  }, []);

  const answer = async (call: IncomingCall) => {
    setWorking(true);
    setSeen((s) => [...s, call.id]);
    try {
      // The microphone (and camera) first: pick up only if we can be heard.
      const probe = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: call.kind === "VIDEO",
      });
      probe.getTracks().forEach((t) => t.stop());
      const grant = await api<CallJoin>(`patient/call/${call.id}/answer`, {
        method: "POST",
      });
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
      next.on(RoomEvent.Disconnected, () => {
        room.current = null;
        leaveRoom();
      });
      setName(call.doctorName);
      setJoin(grant);
      await next.connect(grant.url, grant.token);
      room.current = next;
      await next.localParticipant.setMicrophoneEnabled(true);
      if (grant.session.kind === "VIDEO") {
        await next.localParticipant.setCameraEnabled(true);
        camera.current =
          next.localParticipant.getTrackPublication(Track.Source.Camera)
            ?.track ?? null;
      }
    } catch (e) {
      leaveRoom();
      toast.error(
        e instanceof DOMException
          ? t("Allow the microphone (and camera) in your browser to answer")
          : errorMessage(e),
      );
    } finally {
      setWorking(false);
    }
  };

  const decline = async (call: IncomingCall) => {
    setWorking(true);
    setSeen((s) => [...s, call.id]);
    try {
      await api(`patient/call/${call.id}/reject`, { method: "POST" });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setWorking(false);
    }
  };

  const hangUp = async () => {
    const id = join?.session.id;
    leaveRoom();
    if (id !== undefined) {
      await api(`patient/call/${id}/end`, { method: "POST" }).catch(
        () => undefined,
      );
    }
  };

  if (ringing) {
    return (
      <div
        role="alertdialog"
        aria-label={t("Incoming call")}
        className="fixed inset-0 z-50 grid place-items-center bg-zinc-900/85 p-6 text-white"
      >
        <div className="flex w-full max-w-sm flex-col items-center gap-3 text-center">
          <Avatar
            name={ringing.doctorName}
            className="size-28 rounded-full text-4xl ring-4 ring-white/20"
          />
          <p className="text-2xl font-semibold">{ringing.doctorName}</p>
          <p className="text-sm text-white/75" role="status">
            {t(
              ringing.kind === "VIDEO"
                ? "Video call from your doctor"
                : "Audio call from your doctor",
            )}
          </p>
          <div className="mt-6 flex items-center gap-10">
            <button
              type="button"
              disabled={working}
              onClick={() => decline(ringing)}
              aria-label={t("Decline")}
              className="grid size-16 cursor-pointer place-items-center rounded-full bg-red-600 shadow-lg hover:bg-red-700 disabled:opacity-60"
            >
              <PhoneOff className="size-7" aria-hidden />
            </button>
            <button
              type="button"
              disabled={working}
              onClick={() => answer(ringing)}
              aria-label={t("Answer")}
              className="grid size-16 cursor-pointer place-items-center rounded-full bg-emerald-500 shadow-lg hover:bg-emerald-600 disabled:opacity-60"
            >
              <Phone className="size-7" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!join) return null;
  const video = join.session.kind === "VIDEO";
  const started = join.session.answeredAt
    ? (now - new Date(join.session.answeredAt).getTime()) / 1000
    : 0;

  return (
    <div
      role="dialog"
      aria-label={t("Call")}
      className="fixed inset-0 z-50 bg-zinc-900 text-white"
    >
      {/* The doctor's picture and sound are attached here. */}
      <div ref={remote} className="absolute inset-0 [&>video]:size-full" />
      {video ? (
        <video
          ref={local}
          muted
          playsInline
          className="absolute bottom-28 right-4 z-10 h-28 w-40 -scale-x-100 rounded-xl border-2 border-white/40 bg-zinc-800 object-cover shadow-lg sm:h-36 sm:w-52"
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <Avatar
            name={name}
            className="size-28 rounded-full text-4xl ring-4 ring-white/20"
          />
        </div>
      )}
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-linear-to-b from-black/60 to-transparent p-4">
        <p className="truncate text-sm font-semibold">{name}</p>
        <span className="rounded-full bg-black/50 px-3 py-1 text-xs font-semibold tabular-nums">
          {clock(started)}
        </span>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-center gap-4 bg-linear-to-t from-black/70 to-transparent px-4 pb-6 pt-12">
        <button
          type="button"
          aria-label={t(muted ? "Unmute" : "Mute")}
          title={t(muted ? "Unmute" : "Mute")}
          onClick={async () => {
            await room.current?.localParticipant.setMicrophoneEnabled(muted);
            setMuted(!muted);
          }}
          className={`${round} ${muted ? "bg-white/90 text-zinc-900" : "bg-white/20 hover:bg-white/30"}`}
        >
          {muted ? (
            <MicOff className="size-5" aria-hidden />
          ) : (
            <Mic className="size-5" aria-hidden />
          )}
        </button>
        {video && (
          <button
            type="button"
            aria-label={t(cameraOff ? "Camera on" : "Camera off")}
            title={t(cameraOff ? "Camera on" : "Camera off")}
            onClick={async () => {
              await room.current?.localParticipant.setCameraEnabled(cameraOff);
              setCameraOff(!cameraOff);
            }}
            className={`${round} ${cameraOff ? "bg-white/90 text-zinc-900" : "bg-white/20 hover:bg-white/30"}`}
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
          aria-label={t("End call")}
          title={t("End call")}
          onClick={hangUp}
          className="grid h-12 w-16 cursor-pointer place-items-center rounded-full bg-red-600 shadow-lg hover:bg-red-700"
        >
          <PhoneOff className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
