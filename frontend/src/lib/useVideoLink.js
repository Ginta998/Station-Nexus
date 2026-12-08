import { useEffect, useState } from "react";
import { videoLink, videoUrl } from "@/lib/api";

// Le film se lit par un lien éphémère (signé par le serveur, il expire après la séance) : plus de jeton de compte dans l'adresse.
// La bande-annonce, publique, garde son adresse simple.
export default function useVideoLink(item, kind, on = true) {
  const [src, setSrc] = useState(kind === "film" ? "" : (item ? videoUrl(item.id, kind, item.updated_at) : ""));
  useEffect(() => {
    if (!item || !on) return undefined;
    if (kind !== "film") { setSrc(videoUrl(item.id, kind, item.updated_at)); return undefined; }
    let live = true;
    videoLink(item.id, kind).then((u) => { if (live) setSrc(u); }).catch(() => { if (live) setSrc(videoUrl(item.id, kind, item.updated_at)); });
    return () => { live = false; };
  }, [item?.id, item?.updated_at, kind, on]); // eslint-disable-line react-hooks/exhaustive-deps
  return src;
}
