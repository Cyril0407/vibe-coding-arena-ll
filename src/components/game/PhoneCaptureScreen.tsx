"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { closeRelayChannel, openRelayChannel, relayAvailable } from "@/lib/supabase/browser";
import { RELAY_EVENTS, fileToBase64, isRelayImageType, relayChannelName, splitPhoto } from "@/lib/relay/photo-relay";
import { shrinkPhotos } from "@/lib/upload/shrink-photo";
import styles from "./capture.module.css";

type Link = "connecting" | "linked" | "silent" | "offline";
interface SentPhoto { id: string; preview: string; state: "sending" | "shown" | "failed" }

const LINK_MESSAGES: Record<Link, string> = {
  connecting: "Connexion à l’écran…",
  linked: "Relié à l’écran : chaque photo s’y affiche.",
  silent: "L’écran ne répond pas. Laisse la page photo ouverte sur l’ordinateur.",
  offline: "Connexion impossible. Vérifie le réseau, puis rescanne le QR code.",
};

/** Page ouverte par le QR code : le téléphone photographie le cours, l'écran du site reçoit les photos. */
export function PhoneCaptureScreen({ code }: { code: string }) {
  const [link, setLink] = useState<Link>(() => relayAvailable() ? "connecting" : "offline");
  const [photos, setPhotos] = useState<SentPhoto[]>([]);
  const [error, setError] = useState("");
  const [launched, setLaunched] = useState(false);
  const channel = useRef<ReturnType<typeof openRelayChannel> | null>(null);
  const camera = useRef<HTMLInputElement>(null);
  const importer = useRef<HTMLInputElement>(null);
  const previewUrls = useRef<string[]>([]);

  useEffect(() => {
    if (!relayAvailable()) return;
    const relay = openRelayChannel(relayChannelName(code), true);
    channel.current = relay;
    const silence = window.setTimeout(() => setLink((current) => current === "connecting" ? "silent" : current), 6_000);
    relay
      .on("broadcast", { event: RELAY_EVENTS.ready }, () => setLink("linked"))
      .on("broadcast", { event: RELAY_EVENTS.received }, ({ payload }) => {
        const id = (payload as { id?: unknown }).id;
        setPhotos((list) => list.map((photo) => photo.id === id ? { ...photo, state: "shown" } : photo));
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") void relay.send({ type: "broadcast", event: RELAY_EVENTS.hello, payload: {} });
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") setLink("offline");
      });
    return () => {
      window.clearTimeout(silence);
      channel.current = null;
      closeRelayChannel(relay);
    };
  }, [code]);

  useEffect(() => {
    const previews = previewUrls.current;
    return () => previews.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  async function send(file: File) {
    const relay = channel.current;
    if (!relay) return;
    const [page] = await shrinkPhotos([file]);
    if (!isRelayImageType(page.type)) {
      setError("Ce format de photo n’est pas pris en charge. Prends une photo avec l’appareil photo.");
      return;
    }
    const id = crypto.randomUUID();
    const preview = URL.createObjectURL(page);
    previewUrls.current.push(preview);
    setPhotos((list) => [...list, { id, preview, state: "sending" }]);
    for (const chunk of splitPhoto(id, page.type, await fileToBase64(page))) {
      const result = await relay.send({ type: "broadcast", event: RELAY_EVENTS.chunk, payload: chunk });
      if (result !== "ok") {
        setPhotos((list) => list.map((photo) => photo.id === id ? { ...photo, state: "failed" } : photo));
        setError("La photo n’a pas pu partir. Reprends-la.");
        return;
      }
    }
  }

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    setError("");
    if (files.some((file) => !file.type.startsWith("image/"))) {
      setError("Ici, seulement des photos. Un PDF s’importe depuis l’ordinateur.");
      return;
    }
    for (const file of files) await send(file);
  }

  function launch() {
    void channel.current?.send({ type: "broadcast", event: RELAY_EVENTS.submit, payload: {} });
    setLaunched(true);
  }

  const shown = photos.filter((photo) => photo.state === "shown").length;
  const sending = photos.some((photo) => photo.state === "sending");
  const last = photos.at(-1);

  if (launched) {
    return (
      <section className={`flamel-screen cam ${styles.camera}`} aria-labelledby="relay-title">
        <header className="cam-top"><span /><h1 id="relay-title">C’est parti !</h1><span /></header>
        <p className="cam-status">Regarde l’écran : Flamel lit ton cours et prépare l’aventure.</p>
        <button type="button" className={styles.demoLink} onClick={() => setLaunched(false)}>Ajouter une autre page</button>
      </section>
    );
  }

  return (
    <section className={`flamel-screen cam ${styles.camera}`} data-screen-id="phone-capture" aria-labelledby="relay-title">
      <header className="cam-top"><span /><h1 id="relay-title">Photographie ton cours</h1><span /></header>
      <p className="cam-status" role="status">{LINK_MESSAGES[link]}</p>
      <input ref={camera} className={styles.hiddenInput} type="file" accept="image/*" capture="environment" onChange={choose} aria-label="Prendre la page en photo" />
      <input ref={importer} className={styles.hiddenInput} type="file" accept="image/*" multiple onChange={choose} aria-label="Choisir des photos du cours" />
      <div className="cam-view">
        {last ? <span className={styles.lastPage} style={{ backgroundImage: `url("${last.preview}")` }} role="img" aria-label="Dernière page photographiée" /> : <div className="cam-frame" aria-hidden="true"><i /><i /><i /><i /></div>}
        {photos.length > 0 && <span className="cam-chip">{sending ? "Envoi à l’écran…" : `${shown} page${shown > 1 ? "s" : ""} à l’écran`}</span>}
      </div>
      {photos.length === 0 && <p className={styles.privacy}>Cadre toute la page, bien éclairée. Pas de nom ni de visage sur la photo.</p>}
      {error && <p role="alert" className={styles.captureError}>{error}</p>}
      <div className="cam-controls">
        <button type="button" className="cam-side" onClick={() => importer.current?.click()} disabled={link === "offline"}>Galerie</button>
        <button type="button" className="cam-shutter" aria-label="Prendre la photo de la page" onClick={() => camera.current?.click()} disabled={link === "offline"} />
        <button type="button" className={`cam-send ${shown === 0 || sending ? "is-off" : ""}`} disabled={shown === 0 || sending} onClick={launch}>Lancer</button>
      </div>
    </section>
  );
}
