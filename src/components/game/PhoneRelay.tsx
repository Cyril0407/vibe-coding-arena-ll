"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { encode } from "uqr";
import { closeRelayChannel, openRelayChannel, relayAvailable } from "@/lib/supabase/browser";
import { RELAY_EVENTS, base64ToFile, createPhotoAssembler, createRelayCode, relayChannelName } from "@/lib/relay/photo-relay";
import styles from "./capture.module.css";

type RelayState = "waiting" | "connected" | "receiving" | "offline";

const MESSAGES: Record<RelayState, string> = {
  waiting: "Scanne ce code avec un téléphone pour photographier le cours.",
  connected: "Téléphone connecté. Prends la photo du cours.",
  receiving: "Photo en route…",
  offline: "Le relais du téléphone est indisponible. Utilise « Importer ».",
};

const noSubscription = () => () => {};

function captureLink(origin: string, code: string, worldId: string): string {
  const url = new URL("/demo/capture", origin);
  url.searchParams.set("c", code);
  url.searchParams.set("world", worldId);
  return url.href;
}

function QrCode({ text }: { text: string }) {
  const { data, size } = encode(text, { ecc: "M", border: 2 });
  const path = data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return <svg className={styles.qr} data-link={text} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="QR code à scanner avec le téléphone" shapeRendering="crispEdges"><rect width={size} height={size} fill="#fff" /><path d={path} fill="#16130f" /></svg>;
}

/** Sur grand écran, un QR code relie un téléphone à cet écran : chaque photo prise arrive ici. */
export function PhoneRelay({ worldId, compact, onPhoto, onSubmit }: {
  worldId: string;
  compact: boolean;
  onPhoto: (file: File) => void;
  onSubmit: () => void;
}) {
  const [code] = useState(createRelayCode);
  const [state, setState] = useState<RelayState>(() => relayAvailable() ? "waiting" : "offline");
  const origin = useSyncExternalStore(noSubscription, () => window.location.origin, () => "");
  const link = origin ? captureLink(origin, code, worldId) : "";
  const latest = useRef({ onPhoto, onSubmit });
  useEffect(() => { latest.current = { onPhoto, onSubmit }; }, [onPhoto, onSubmit]);

  useEffect(() => {
    if (!relayAvailable()) return;
    const channel = openRelayChannel(relayChannelName(code));
    const add = createPhotoAssembler();
    let count = 0;
    const answer = (event: string, payload: Record<string, unknown> = {}) => void channel.send({ type: "broadcast", event, payload });
    channel
      .on("broadcast", { event: RELAY_EVENTS.hello }, () => { setState("connected"); answer(RELAY_EVENTS.ready); })
      .on("broadcast", { event: RELAY_EVENTS.chunk }, ({ payload }) => {
        setState("receiving");
        const photo = add(payload);
        if (!photo) return;
        count += 1;
        latest.current.onPhoto(base64ToFile(photo, `photo-telephone-${count}.${photo.type.split("/")[1]}`));
        setState("connected");
        answer(RELAY_EVENTS.received, { id: photo.id });
      })
      .on("broadcast", { event: RELAY_EVENTS.submit }, () => latest.current.onSubmit())
      .subscribe((status) => {
        if (status === "SUBSCRIBED") answer(RELAY_EVENTS.ready);
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") setState("offline");
      });
    return () => closeRelayChannel(channel);
  }, [code]);

  if (state === "offline") return <p className={styles.relayNote} role="status">{MESSAGES.offline}</p>;
  return (
    <div className={compact ? `${styles.relay} ${styles.relayCompact}` : styles.relay} aria-live="polite">
      {link && <QrCode text={link} />}
      <p>{compact && state !== "receiving" ? "Une autre page ? Reprends une photo." : MESSAGES[state]}</p>
    </div>
  );
}
