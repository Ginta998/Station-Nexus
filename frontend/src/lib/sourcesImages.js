// Sources d'artworks sans clé, interrogées depuis le navigateur. Chacune rend une liste { id, url, thumb, title }.
const getJson = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(String(r.status)); return r.json(); };
export const ART_SOURCES = [
  // 19 déc. (Brichel) : « Ma galerie », le Pinterest de Nexus, est une source comme les autres (en premier)
  { k: "galerie", label: "Ma galerie", hint: "Tes images, tes collections, tes murs d'inspiration", ph: "Une collection, un mur…" },
  { k: "sgdb", label: "Jeux", hint: "SteamGridDB", ph: "Nom du jeu, en anglais de préférence" },
  { k: "wiki", label: "Affiches", hint: "Wikipédia : films, séries, albums, jeux", ph: "Titre du film, de la série, de l'album…",
    run: async (q) => { const d = await getJson(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=16&prop=pageimages&piprop=thumbnail%7Coriginal&pithumbsize=600&pilicense=any`);
      return Object.values(d.query?.pages || {}).filter((x) => x.thumbnail).sort((a, b) => a.index - b.index).map((x) => ({ id: "w" + x.pageid, url: x.thumbnail.source, thumb: x.thumbnail.source, title: x.title })); } },
  { k: "jikan", label: "Manga & anime", hint: "MyAnimeList", ph: "Titre du manga ou de l'anime",
    run: async (q) => { const [a, m] = await Promise.all(["anime", "manga"].map((t) => getJson(`https://api.jikan.moe/v4/${t}?q=${encodeURIComponent(q)}&limit=8&sfw=true`).catch(() => ({ data: [] }))));
      return [...(m.data || []), ...(a.data || [])].map((x) => ({ id: x.url, url: x.images?.jpg?.large_image_url || x.images?.jpg?.image_url, thumb: x.images?.jpg?.image_url, title: x.title })).filter((x) => x.url); } },
  { k: "ol", label: "Livres", hint: "Open Library", ph: "Titre du livre, auteur",
    run: async (q) => { const d = await getJson(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=20&fields=key,title,cover_i,author_name`);
      return (d.docs || []).filter((x) => x.cover_i).map((x) => ({ id: x.key, url: `https://covers.openlibrary.org/b/id/${x.cover_i}-L.jpg`, thumb: `https://covers.openlibrary.org/b/id/${x.cover_i}-M.jpg`, title: `${x.title}${x.author_name ? " · " + x.author_name[0] : ""}` })); } },
  { k: "aic", label: "Domaine public", hint: "Art Institute of Chicago : œuvres du domaine public (CC0)", ph: "Thème, artiste, époque : samurai, Hokusai, nuit…",
    run: async (q) => { const d = await getJson(`https://api.artic.edu/api/v1/artworks/search?q=${encodeURIComponent(q)}&query[term][is_public_domain]=true&fields=id,title,image_id,artist_title&limit=24`);
      return (d.data || []).filter((x) => x.image_id).map((x) => ({ id: "a" + x.id, url: `https://www.artic.edu/iiif/2/${x.image_id}/full/1686,/0/default.jpg`, thumb: `https://www.artic.edu/iiif/2/${x.image_id}/full/400,/0/default.jpg`, title: `${x.title}${x.artist_title ? " · " + x.artist_title : ""} (domaine public)` })); } },
  { k: "commons", label: "Commons", hint: "Wikimedia Commons : vérifie la licence de chaque image", ph: "Ce que tu cherches, en anglais de préférence",
    run: async (q) => { const d = await getJson(`https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=24&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=420`);
      return Object.values(d.query?.pages || {}).filter((x) => x.imageinfo?.[0]?.thumburl && /\.(jpe?g|png|webp)$/i.test(x.title)).map((x) => { const ii = x.imageinfo[0]; const lic = ii.extmetadata?.LicenseShortName?.value || "licence à vérifier"; return { id: "c" + x.pageid, url: ii.url, thumb: ii.thumburl, title: `${x.title.replace(/^File:/, "")} · ${lic}` }; }); } },
  { k: "photos", label: "Photos libres", hint: "Openverse : photos et dessins sous licence libre", ph: "Ce que tu cherches, en anglais de préférence",
    run: async (q) => { const d = await getJson(`https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=20&mature=false`);
      return (d.results || []).filter((x) => x.url).map((x) => ({ id: "o" + x.id, url: x.url, thumb: x.thumbnail || x.url, title: `${x.title || "Image"}${x.creator ? " · " + x.creator : ""} · ${(x.license || "").toUpperCase()}` })); } },
  { k: "itunes", label: "Musique", hint: "Pochettes d'albums", ph: "Artiste, album",
    run: async (q) => { const d = await getJson(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=album&limit=20`);
      return (d.results || []).map((x) => ({ id: "i" + x.collectionId, url: (x.artworkUrl100 || "").replace("100x100", "600x600"), thumb: (x.artworkUrl100 || "").replace("100x100", "200x200"), title: `${x.collectionName} · ${x.artistName}` })).filter((x) => x.url); } },
];
