import hashlib
import json
import os
import random
import re
import string
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlencode

import requests
import yt_dlp
from flask import Flask, Response, jsonify, redirect, request, send_file, send_from_directory, stream_with_context
from ytmusicapi import YTMusic

def _load_local_env():
    env_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

_load_local_env()

GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.environ.get("GOOGLE_CLIENT_SECRET", "")
SCOPES = "https://www.googleapis.com/auth/youtube https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
USERS_DIR = os.path.join(BASE_DIR, "user_data")
os.makedirs(USERS_DIR, exist_ok=True)

app = Flask(__name__, static_folder=os.path.join(BASE_DIR, "static"))
ytm_public = YTMusic()
executor = ThreadPoolExecutor(max_workers=6)

PIPED_INSTANCES = [
    "https://pipedapi.kavin.rocks",
    "https://pipedapi.adminforge.de",
    "https://api.piped.private.coffee",
]
INVIDIOUS_INSTANCES = [
    "https://inv.nadeko.net",
    "https://invidious.nerdvpn.de",
]

_cache = {}
_cache_lock = threading.Lock()
_data_lock = threading.Lock()
_rooms = {}
_rooms_lock = threading.Lock()

ISO_DUR_RE = re.compile(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?")


def cache_get(key):
    with _cache_lock:
        entry = _cache.get(key)
        if entry and entry["exp"] > time.time():
            return entry["val"]
        if entry:
            _cache.pop(key, None)
    return None


def cache_set(key, val, ttl=300):
    with _cache_lock:
        _cache[key] = {"val": val, "exp": time.time() + ttl}


def get_user_id(auth, ytm_cookie=""):
    """Derive a strictly isolated per-user storage ID. Returns None if logged out."""
    if auth and isinstance(auth, dict):
        user = auth.get("user") or {}
        ident = (user.get("email") or user.get("id") or auth.get("access_token") or "").strip().lower()
        if ident:
            return hashlib.sha256(ident.encode("utf-8")).hexdigest()[:24]
    if ytm_cookie and "SAPISID=" in ytm_cookie:
        return "ytm_" + hashlib.sha256(ytm_cookie.strip().encode("utf-8")).hexdigest()[:20]
    return None


def user_data_path(uid):
    return os.path.join(USERS_DIR, f"u_{uid}.json")


def load_user_data(uid):
    if not uid:
        return {"history": [], "play_events": [], "play_counts": {}, "metrolist_playlists": []}
    path = user_data_path(uid)
    with _data_lock:
        if os.path.exists(path):
            try:
                with open(path, "r", encoding="utf-8") as f:
                    d = json.load(f)
                    d.setdefault("history", [])
                    d.setdefault("play_events", [])
                    d.setdefault("play_counts", {})
                    d.setdefault("metrolist_playlists", [])
                    return d
            except Exception:
                pass
        return {"history": [], "play_events": [], "play_counts": {}, "metrolist_playlists": []}


def save_user_data(uid, data):
    if not uid:
        return
    path = user_data_path(uid)
    with _data_lock:
        try:
            tmp = path + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(data, f)
            os.replace(tmp, path)
        except Exception:
            pass


def parse_iso_duration(iso_str):
    if not iso_str:
        return 0, ""
    m = ISO_DUR_RE.match(iso_str)
    if not m:
        return 0, ""
    h = int(m.group(1) or 0)
    mins = int(m.group(2) or 0)
    secs = int(m.group(3) or 0)
    total = h * 3600 + mins * 60 + secs
    label = f"{h}:{mins:02d}:{secs:02d}" if h else f"{mins}:{secs:02d}"
    return total, label


def parse_duration_text(text):
    if not text or ":" not in str(text):
        return 0
    parts = [int(p) for p in str(text).split(":") if p.isdigit()]
    if len(parts) == 2:
        return parts[0] * 60 + parts[1]
    if len(parts) == 3:
        return parts[0] * 3600 + parts[1] * 60 + parts[2]
    return 0


NON_MUSIC_KEYWORDS = (
    "tutorial", "how to make", "godot", "unity ", "unreal engine", "gameplay",
    "walkthrough", "playthrough", "speedrun", "pc build", "pc building",
    "unboxing", "review", "reacts to", "podcast episode", "full movie",
    "free roam", "minecraft", "fortnite", "roblox", "gta 6", "gta v",
    "coding", "programming", "python ", "javascript", "chatgpt", "3d models",
    "stealth bomber", "decoy effect", "#shorts", "#short"
)


def is_music_video(item):
    """Strict YouTube Music filter: requires official Music category, Topic/VEVO artist channel, or Music topic tag; blocks Shorts & non-music."""
    snip = item.get("snippet", {})
    title = (snip.get("title") or "").lower()
    desc = (snip.get("description") or "").lower()
    channel = snip.get("videoOwnerChannelTitle") or snip.get("channelTitle") or ""
    cat_id = str(snip.get("categoryId") or "")
    dur_sec, _ = parse_iso_duration(item.get("contentDetails", {}).get("duration", ""))
    topics = item.get("topicDetails", {}).get("topicCategories", []) or []

    # Always block Shorts and Shorts-audio clips
    if "#shorts" in title or "#short" in title or "#shorts" in desc[:250] or "youtube.com/shorts" in desc[:250]:
        return False
    is_official_channel = channel.endswith(" - Topic") or channel.lower().endswith("vevo")
    min_dur = 60 if is_official_channel else 80
    if dur_sec and dur_sec < min_dur:
        return False
    # Reject non-music keywords even if mis-tagged
    if any(kw in title for kw in NON_MUSIC_KEYWORDS):
        return False
    # Reject long non-music videos unless official music
    if dur_sec > 900 and cat_id != "10" and not is_official_channel:
        return False

    # Require explicit YouTube Music signal (never pass random Entertainment/Sports/Comedy/Chess/Tech videos)
    if is_official_channel or cat_id == "10":
        return True

    music_topic_markers = (
        "/wiki/music", "hip_hop", "pop_music", "rock_music", "electronic_music",
        "rhythm_and_blues", "latin_music", "jazz", "classical_music",
        "country_music", "reggae", "soul_music", "independent_music", "reggaeton"
    )
    for t in topics:
        if any(m in t.lower() for m in music_topic_markers):
            return True

    return False


def format_yt_video(item, playlist_item_id=None):
    snip = item.get("snippet", {})
    rid = snip.get("resourceId", {})
    vid = rid.get("videoId") or (item.get("id") if isinstance(item.get("id"), str) else item.get("id", {}).get("videoId"))
    thumbs = snip.get("thumbnails", {})
    thumb_url = (thumbs.get("high") or thumbs.get("medium") or thumbs.get("default") or {}).get("url", "")
    channel = snip.get("videoOwnerChannelTitle") or snip.get("channelTitle") or "YouTube Music"
    channel = re.sub(r"\s*-\s*Topic$", "", channel).strip()
    dur_sec, dur_label = parse_iso_duration(item.get("contentDetails", {}).get("duration", ""))
    return {
        "videoId": vid,
        "playlistItemId": playlist_item_id,
        "title": snip.get("title", "Unknown"),
        "artists": [{"name": channel}],
        "album": "",
        "duration": dur_label,
        "durationSec": dur_sec,
        "isExplicit": False,
        "thumbnails": [{"url": thumb_url}] if thumb_url else [],
    }


def normalize_ytm_track(t):
    if not isinstance(t, dict):
        return None
    vid = t.get("videoId")
    if not vid:
        return None
    title = t.get("title", "Unknown")
    if "#shorts" in title.lower():
        return None
    artists = t.get("artists") or []
    if not artists and t.get("author"):
        artists = [{"name": t["author"]}]
    album = t.get("album")
    album_name = album.get("name", "") if isinstance(album, dict) else (album or "")
    dur = t.get("duration") or ""
    dur_sec = t.get("duration_seconds") or parse_duration_text(dur)
    if dur_sec and dur_sec < 55:
        return None
    thumbs = t.get("thumbnails") or t.get("thumbnail") or []
    if isinstance(thumbs, dict):
        thumbs = [thumbs]
    return {
        "videoId": vid,
        "title": title,
        "artists": [{"name": a.get("name", "Unknown")} for a in artists if isinstance(a, dict) and a.get("name")] or [{"name": "Unknown"}],
        "album": album_name,
        "duration": dur,
        "durationSec": dur_sec,
        "isExplicit": bool(t.get("isExplicit")),
        "thumbnails": thumbs,
    }


def record_play(uid, track):
    if not uid or not track or not track.get("videoId"):
        return
    data = load_user_data(uid)
    vid = track["videoId"]
    now = int(time.time())
    dur_sec = track.get("durationSec") or parse_duration_text(track.get("duration", "")) or 180
    entry = {
        "videoId": vid,
        "title": track.get("title", "Unknown"),
        "artists": track.get("artists", [{"name": "Unknown"}]),
        "album": track.get("album", ""),
        "duration": track.get("duration", ""),
        "durationSec": dur_sec,
        "isExplicit": bool(track.get("isExplicit")),
        "thumbnails": track.get("thumbnails", []),
        "playedAt": now,
    }
    history = [h for h in data.get("history", []) if h.get("videoId") != vid]
    history.insert(0, entry)
    data["history"] = history[:200]

    events = data.get("play_events", [])
    events.append({"videoId": vid, "ts": now, "sec": dur_sec})
    data["play_events"] = events[-2500:]

    counts = data.get("play_counts", {})
    prev = counts.get(vid, {"count": 0, "track": entry})
    prev["count"] = prev.get("count", 0) + 1
    prev["track"] = entry
    counts[vid] = prev
    data["play_counts"] = counts
    save_user_data(uid, data)


def _extract_with_ytdlp(video_id, clients):
    opts = {
        "format": "bestaudio[ext=m4a]/bestaudio[ext=webm]/bestaudio/best",
        "quiet": True,
        "no_warnings": True,
        "noplaylist": True,
        "skip_download": True,
        "extract_flat": False,
        "geo_bypass": True,
        "socket_timeout": 12,
        "extractor_args": {"youtube": {"player_client": clients}},
    }
    cookie_file = os.environ.get("YTM_COOKIES_FILE") or os.path.join(BASE_DIR, "cookies.txt")
    if os.path.exists(cookie_file):
        opts["cookiefile"] = cookie_file
    with yt_dlp.YoutubeDL(opts) as y:
        info = y.extract_info(f"https://www.youtube.com/watch?v={video_id}", download=False)
    if not info or not info.get("url"):
        raise RuntimeError("No stream URL returned")
    headers = dict(info.get("http_headers") or {})
    headers.setdefault("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
    return {
        "url": info["url"],
        "mime": "audio/mp4" if info.get("ext") in ("m4a", "mp4") else "audio/webm",
        "ext": info.get("ext", "m4a"),
        "abr": info.get("abr") or 0,
        "headers": headers,
    }


def _extract_with_piped_or_invidious(video_id):
    ua = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
    for base in PIPED_INSTANCES:
        try:
            r = requests.get(f"{base}/streams/{video_id}", headers=ua, timeout=5)
            if r.ok:
                streams = r.json().get("audioStreams") or []
                streams = [s for s in streams if s.get("url")]
                if streams:
                    best = max(streams, key=lambda s: s.get("bitrate") or 0)
                    return {
                        "url": best["url"],
                        "mime": best.get("mimeType", "audio/mp4").split(";")[0],
                        "ext": "m4a" if "mp4" in best.get("mimeType", "") else "webm",
                        "abr": (best.get("bitrate") or 0) // 1000,
                        "headers": ua,
                    }
        except Exception:
            continue
    for base in INVIDIOUS_INSTANCES:
        try:
            r = requests.get(f"{base}/api/v1/videos/{video_id}", headers=ua, timeout=5)
            if r.ok:
                fmts = [f for f in (r.json().get("adaptiveFormats") or []) if str(f.get("type", "")).startswith("audio/") and f.get("url")]
                if fmts:
                    best = max(fmts, key=lambda f: int(f.get("bitrate") or 0))
                    return {
                        "url": best["url"],
                        "mime": best.get("type", "audio/mp4").split(";")[0],
                        "ext": "m4a" if "mp4" in best.get("type", "") else "webm",
                        "abr": int(best.get("bitrate") or 0) // 1000,
                        "headers": ua,
                    }
        except Exception:
            continue
    raise RuntimeError("All audio stream providers failed")


def resolve_stream_info(video_id, force_refresh=False):
    ck = f"stream_info:{video_id}"
    if not force_refresh:
        cached = cache_get(ck)
        if cached:
            return cached
    last_err = None
    for clients in (["android_vr"], ["tv", "mweb"], ["ios"], ["web"]):
        try:
            res = _extract_with_ytdlp(video_id, clients)
            cache_set(ck, res, ttl=2400)
            return res
        except Exception as e:
            last_err = e
    try:
        res = _extract_with_piped_or_invidious(video_id)
        cache_set(ck, res, ttl=1200)
        return res
    except Exception as e:
        last_err = e
    raise RuntimeError(str(last_err or "Failed to resolve audio stream"))


def get_redirect_uri():
    raw_proto = request.headers.get("X-Forwarded-Proto", "https" if "trycloudflare.com" in request.host else request.scheme)
    proto = raw_proto.split(",")[0].strip()
    return f"{proto}://{request.host}/oauth/callback"


def refresh_google_token(auth):
    refresh_token = auth.get("refresh_token")
    if not refresh_token:
        return None
    res = requests.post("https://oauth2.googleapis.com/token", data={
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "refresh_token": refresh_token,
        "grant_type": "refresh_token",
    }, timeout=15)
    if not res.ok:
        return None
    data = res.json()
    auth["access_token"] = data["access_token"]
    auth["expires_at"] = int(time.time()) + int(data.get("expires_in", 3600))
    return auth


def get_request_context():
    raw_auth = request.headers.get("X-Google-Auth")
    ytm_cookie = (request.headers.get("X-YTM-Cookie") or "").strip()
    auth = None
    refreshed = False
    if raw_auth:
        try:
            auth = json.loads(raw_auth)
            if time.time() > auth.get("expires_at", 0) - 60:
                updated = refresh_google_token(auth)
                if updated:
                    auth = updated
                    refreshed = True
        except Exception:
            auth = None
    uid = get_user_id(auth, ytm_cookie)
    return auth, refreshed, ytm_cookie, uid


def get_ytm_client(ytm_cookie):
    """Build an authenticated YTMusic WEB_REMIX client if a music.youtube.com Cookie header is provided."""
    if not ytm_cookie or "SAPISID=" not in ytm_cookie:
        return None
    try:
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
            "Accept": "*/*",
            "Content-Type": "application/json",
            "X-Goog-AuthUser": "0",
            "x-origin": "https://music.youtube.com",
            "Origin": "https://music.youtube.com",
            "Cookie": ytm_cookie,
        }
        return YTMusic(auth=json.dumps(headers))
    except Exception:
        return None


def yt_api(method, path, auth, params=None, body=None):
    url = f"https://www.googleapis.com/youtube/v3/{path}"
    headers = {"Authorization": f"Bearer {auth['access_token']}", "Content-Type": "application/json"}
    res = requests.request(method, url, headers=headers, params=params, json=body, timeout=15)
    if res.status_code == 401 and auth.get("refresh_token"):
        updated = refresh_google_token(auth)
        if updated:
            headers["Authorization"] = f"Bearer {updated['access_token']}"
            res = requests.request(method, url, headers=headers, params=params, json=body, timeout=15)
    return res


def fetch_video_details_map(auth, video_ids):
    result = {}
    unique_ids = list(dict.fromkeys([v for v in video_ids if v]))
    missing = []
    for vid in unique_ids:
        c = cache_get(f"vmeta:{vid}")
        if c is not None:
            result[vid] = c
        else:
            missing.append(vid)
    for i in range(0, len(missing), 50):
        batch = missing[i:i + 50]
        res = yt_api("GET", "videos", auth, params={
            "part": "snippet,contentDetails,topicDetails",
            "id": ",".join(batch),
        })
        if res.ok:
            for item in res.json().get("items", []):
                vid = item.get("id")
                if vid:
                    cache_set(f"vmeta:{vid}", item, ttl=1800)
                    result[vid] = item
    return result


def is_youtube_short(video_id):
    """Definitive check: YouTube returns 200 OK for /shorts/<id> if it's a Short, and 303 Redirect if it's a regular video/song."""
    if not video_id:
        return False
    ck = f"is_short:{video_id}"
    cached = cache_get(ck)
    if cached is not None:
        return cached
    try:
        r = requests.head(
            f"https://www.youtube.com/shorts/{video_id}",
            allow_redirects=False,
            timeout=4,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"},
        )
        res = (r.status_code == 200)
    except Exception:
        res = False
    cache_set(ck, res, ttl=86400)
    return res


def filter_out_shorts(tracks, details_map=None):
    """Remove YouTube Shorts from Liked Music in parallel while keeping all real songs."""
    details_map = details_map or {}
    to_check = {}

    for t in tracks:
        vid = t.get("videoId")
        if not vid:
            continue
        dur = t.get("durationSec") or 0
        title_l = (t.get("title") or "").lower()
        vmeta = details_map.get(vid, {})
        channel = vmeta.get("snippet", {}).get("videoOwnerChannelTitle") or vmeta.get("snippet", {}).get("channelTitle") or ""
        is_official_audio = channel.endswith(" - Topic") or channel.lower().endswith("vevo")

        # Official "- Topic" / VEVO tracks or tracks longer than 3m05s cannot be Shorts
        if is_official_audio or dur > 185:
            continue
        if "#shorts" in title_l or "#short" in title_l:
            to_check[vid] = True
            continue
        to_check[vid] = executor.submit(is_youtube_short, vid)

    clean = []
    for t in tracks:
        vid = t.get("videoId")
        if not vid:
            continue
        check = to_check.get(vid)
        if check is True:
            continue
        if check is not None and check.result():
            continue
        # Safety net: if HEAD timed out on a sub-45s non-Topic clip, drop it
        dur = t.get("durationSec") or 0
        if check is not None and 0 < dur < 45:
            continue
        clean.append(t)
    return clean


def fetch_liked_tracks(auth, ytm_auth_client=None, uid=None, force_refresh=False):
    ck = f"liked_tracks:{uid}" if uid else None
    if ck and not force_refresh:
        cached = cache_get(ck)
        if cached is not None:
            return cached

    # 1. Prefer direct YouTube Music WEB_REMIX FEmusic_liked_videos if cookie session is attached
    if ytm_auth_client:
        try:
            lk = ytm_auth_client.get_liked_songs(limit=200)
            tracks = [t for t in (normalize_ytm_track(x) for x in (lk.get("tracks") or [])) if t]
            if tracks:
                if ck:
                    cache_set(ck, tracks, ttl=600)
                return tracks
        except Exception:
            pass

    if not auth:
        return []

    # 2. Try YouTube's Liked Music auto-playlist (LM) directly first (if Google allows it for this token)
    lm_res = yt_api("GET", "playlistItems", auth, params={"part": "snippet,contentDetails", "playlistId": "LM", "maxResults": 50})
    if lm_res.ok and lm_res.json().get("items"):
        raw_items = list(lm_res.json().get("items", []))
        pt = lm_res.json().get("nextPageToken")
        pages = 1
        while pt and pages < 4:
            r2 = yt_api("GET", "playlistItems", auth, params={"part": "snippet,contentDetails", "playlistId": "LM", "maxResults": 50, "pageToken": pt})
            if not r2.ok:
                break
            raw_items.extend(r2.json().get("items", []))
            pt = r2.json().get("nextPageToken")
            pages += 1
        vids = [it.get("snippet", {}).get("resourceId", {}).get("videoId") for it in raw_items]
        details = fetch_video_details_map(auth, vids)
        tracks = []
        for it in raw_items:
            vid = it.get("snippet", {}).get("resourceId", {}).get("videoId")
            if not vid:
                continue
            vmeta = details.get(vid)
            tracks.append(format_yt_video(vmeta) if vmeta else format_yt_video(it))
        tracks = filter_out_shorts(tracks, details)
        if tracks:
            if ck:
                cache_set(ck, tracks, ttl=600)
            return tracks

    # 3. Deep-scan YouTube likes (up to 15 pages / 750 likes) so older liked songs behind Shorts/videos are all found
    tracks = []
    seen = set()
    page_token = None
    for _ in range(15):
        params = {"part": "snippet,contentDetails,topicDetails", "myRating": "like", "maxResults": 50}
        if page_token:
            params["pageToken"] = page_token
        res = yt_api("GET", "videos", auth, params=params)
        if not res.ok:
            break
        payload = res.json()
        for v in payload.get("items", []):
            if is_music_video(v):
                tr = format_yt_video(v)
                if tr["videoId"] and tr["videoId"] not in seen:
                    seen.add(tr["videoId"])
                    tracks.append(tr)
        page_token = payload.get("nextPageToken")
        if not page_token or len(tracks) >= 150:
            break

    tracks = filter_out_shorts(tracks)
    if ck:
        cache_set(ck, tracks, ttl=600)
    return tracks


def classify_user_playlists(auth, raw_playlists, local_metrolist_ids):
    sample_vids = []
    pl_samples = {}

    def fetch_sample(pid):
        ck = f"pl_sample:{pid}"
        cached = cache_get(ck)
        if cached is not None:
            return pid, cached
        r = yt_api("GET", "playlistItems", auth, params={
            "part": "contentDetails",
            "playlistId": pid,
            "maxResults": 6,
        })
        vids = []
        if r.ok:
            for it in r.json().get("items", []):
                vid = it.get("contentDetails", {}).get("videoId")
                if vid:
                    vids.append(vid)
        cache_set(ck, vids, ttl=600)
        return pid, vids

    futs = [executor.submit(fetch_sample, p["id"]) for p in raw_playlists if p.get("contentDetails", {}).get("itemCount", 0) > 0]
    for f in futs:
        pid, vids = f.result()
        pl_samples[pid] = vids
        sample_vids.extend(vids)

    details = fetch_video_details_map(auth, sample_vids) if sample_vids else {}
    out = []
    for p in raw_playlists:
        pid = p["id"]
        snip = p.get("snippet", {})
        thumbs = snip.get("thumbnails", {})
        thumb = (thumbs.get("high") or thumbs.get("medium") or thumbs.get("default") or {}).get("url", "")
        count = p.get("contentDetails", {}).get("itemCount", 0)
        vids = pl_samples.get(pid, [])
        if pid in local_metrolist_ids or count == 0:
            is_music = True
        elif vids:
            music_hits = sum(1 for v in vids if v in details and is_music_video(details[v]))
            is_music = (music_hits / len(vids)) >= 0.4
        else:
            is_music = True

        if is_music:
            out.append({
                "playlistId": pid,
                "title": snip.get("title", "Untitled"),
                "description": snip.get("description", ""),
                "privacy": p.get("status", {}).get("privacyStatus", "private"),
                "count": count,
                "thumbnail": thumb,
            })
    return out


@app.route("/")
def index():
    return send_file(os.path.join(BASE_DIR, "index.html"))


@app.route("/sw.js")
def service_worker():
    res = send_file(os.path.join(BASE_DIR, "static", "sw.js"), mimetype="application/javascript")
    res.headers["Cache-Control"] = "no-cache"
    return res


@app.route("/manifest.json")
def manifest():
    return jsonify({
        "name": "Dhia_ales music",
        "short_name": "Dhia_ales",
        "start_url": "/",
        "display": "standalone",
        "background_color": "#090a0d",
        "theme_color": "#090a0d",
    })


@app.route("/static/<path:filename>")
def serve_static(filename):
    res = send_from_directory(os.path.join(BASE_DIR, "static"), filename)
    res.headers["Cache-Control"] = "no-cache"
    return res


@app.route("/oauth/login")
def oauth_login():
    if not GOOGLE_CLIENT_ID or not GOOGLE_CLIENT_SECRET:
        return "<h3>Missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET environment variables.</h3><a href='/'>Back to Dhia_ales music</a>", 500
    params = {
        "client_id": GOOGLE_CLIENT_ID,
        "redirect_uri": get_redirect_uri(),
        "response_type": "code",
        "scope": SCOPES,
        "access_type": "offline",
        "prompt": "consent",
        "include_granted_scopes": "true",
    }
    return redirect(f"https://accounts.google.com/o/oauth2/v2/auth?{urlencode(params)}")


@app.route("/oauth/callback")
def oauth_callback():
    err = request.args.get("error")
    if err:
        return f"<h3>Google Sign-In Error: {err}</h3><a href='/'>Back to Dhia_ales music</a>", 400
    code = request.args.get("code")
    if not code:
        return redirect("/")

    token_res = requests.post("https://oauth2.googleapis.com/token", data={
        "code": code,
        "client_id": GOOGLE_CLIENT_ID,
        "client_secret": GOOGLE_CLIENT_SECRET,
        "redirect_uri": get_redirect_uri(),
        "grant_type": "authorization_code",
    }, timeout=15)

    if not token_res.ok:
        return f"<h3>Token Exchange Failed</h3><pre>{token_res.text}</pre>", 400

    token_data = token_res.json()
    user_res = requests.get(
        "https://www.googleapis.com/oauth2/v2/userinfo",
        headers={"Authorization": f"Bearer {token_data['access_token']}"},
        timeout=15,
    )
    user_info = user_res.json() if user_res.ok else {}

    auth_payload = {
        "access_token": token_data["access_token"],
        "refresh_token": token_data.get("refresh_token", ""),
        "expires_at": int(time.time()) + int(token_data.get("expires_in", 3600)),
        "user": {
            "id": user_info.get("id", ""),
            "name": user_info.get("name", "Google User"),
            "email": user_info.get("email", ""),
            "picture": user_info.get("picture", ""),
        },
    }
    return f"""<!DOCTYPE html><html><body style="background:#090a0d;color:#eef2f8;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;">
    <p>Signing in...</p>
    <script>
      localStorage.setItem("metrolist_google_auth", {json.dumps(json.dumps(auth_payload))});
      window.location.replace("/");
    </script></body></html>"""


@app.route("/api/sync")
def full_sync():
    auth, refreshed, ytm_cookie, uid = get_request_context()
    if not uid:
        return jsonify({"error": "Not signed in"}), 401

    ytm_client = get_ytm_client(ytm_cookie)
    local = load_user_data(uid)

    playlists = []
    if auth:
        f_pl = executor.submit(yt_api, "GET", "playlists", auth, {"part": "snippet,contentDetails,status", "mine": "true", "maxResults": 50})
        force_sync = request.args.get("force") == "1"
        f_lk = executor.submit(fetch_liked_tracks, auth, ytm_client, uid, force_sync)
        pl_res = f_pl.result()
        liked = f_lk.result()
        if pl_res.status_code == 401 and not ytm_client:
            return jsonify({"error": "Session expired"}), 401
        raw_playlists = pl_res.json().get("items", []) if pl_res.ok else []
        playlists = classify_user_playlists(auth, raw_playlists, set(local.get("metrolist_playlists", [])))
    else:
        liked = fetch_liked_tracks(None, ytm_client, uid, request.args.get("force") == "1")
        if ytm_client:
            try:
                for p in ytm_client.get_library_playlists(limit=50):
                    if p.get("playlistId") and p["playlistId"] != "LM":
                        playlists.append({
                            "playlistId": p["playlistId"],
                            "title": p.get("title", "Playlist"),
                            "description": p.get("description", ""),
                            "privacy": "private",
                            "count": p.get("count", 0),
                            "thumbnail": (p.get("thumbnails") or [{}])[-1].get("url", ""),
                        })
            except Exception:
                pass

    # If WEB_REMIX session cookie is connected, also import official FEmusic_history into user's isolated history
    if ytm_client:
        try:
            ytm_hist = ytm_client.get_history()
            existing_ids = {h.get("videoId") for h in local["history"]}
            added = False
            for raw_item in reversed(ytm_hist[:40]):
                norm = normalize_ytm_track(raw_item)
                if norm and norm["videoId"] not in existing_ids:
                    norm["playedAt"] = int(time.time())
                    local["history"].insert(0, norm)
                    existing_ids.add(norm["videoId"])
                    added = True
            if added:
                local["history"] = local["history"][:200]
                save_user_data(uid, local)
        except Exception:
            pass

    resp = {
        "uid": uid,
        "user": (auth or {}).get("user", {"name": "YouTube Music", "email": "", "picture": ""}),
        "playlists": playlists,
        "liked": liked,
        "hasYtmSession": bool(ytm_client),
    }
    if refreshed and auth:
        resp["refreshed_auth"] = auth
    return jsonify(resp)


def get_public_home_shelves():
    shelves = cache_get("public_home_shelves")
    if shelves is not None:
        return shelves
    try:
        raw_home = ytm_public.get_home(limit=6)
        shelves = []
        for s in raw_home:
            items = [t for t in (normalize_ytm_track(c) for c in (s.get("contents") or [])) if t]
            if items:
                shelves.append({"title": s.get("title", "Mixes"), "contents": items})
        cache_set("public_home_shelves", shelves, ttl=600)
        return shelves
    except Exception:
        return []


@app.route("/api/home")
def get_home():
    auth, refreshed, ytm_cookie, uid = get_request_context()
    mood = request.args.get("mood", "").strip()

    if mood:
        key = f"home_mood:{mood.lower()}"
        cached = cache_get(key)
        if cached:
            return jsonify(cached)
        try:
            raw = ytm_public.search(f"{mood} music", filter="songs", limit=24)
            tracks = [t for t in (normalize_ytm_track(x) for x in raw) if t]
            res = {"mood": mood, "quickPicks": tracks[:12], "shelves": [{"title": f"{mood} picks", "contents": tracks}], "personalized": bool(uid)}
            cache_set(key, res, ttl=300)
            return jsonify(res)
        except Exception as e:
            return jsonify({"error": str(e)}), 400

    public_shelves = get_public_home_shelves()

    # STRICT ISOLATION: Logged-out visitors ONLY receive generic public music mixes
    if not uid:
        qp = public_shelves[0]["contents"][:12] if public_shelves else []
        return jsonify({
            "personalized": False,
            "quickPicks": qp,
            "keepArtists": [],
            "keepTracks": [],
            "speedDial": [],
            "shelves": public_shelves,
        })

    # Signed-in user: load strictly from this user's isolated data
    local = load_user_data(uid)
    history = local.get("history", [])
    counts = local.get("play_counts", {})

    # Optional WEB_REMIX personalized home shelves
    ytm_client = get_ytm_client(ytm_cookie)
    user_shelves = []
    if ytm_client:
        ck = f"ytm_home:{uid}"
        cached_u = cache_get(ck)
        if cached_u is not None:
            user_shelves = cached_u
        else:
            try:
                for s in ytm_client.get_home(limit=6):
                    items = [t for t in (normalize_ytm_track(c) for c in (s.get("contents") or [])) if t]
                    if items:
                        user_shelves.append({"title": s.get("title", "For you"), "contents": items})
                cache_set(ck, user_shelves, ttl=300)
            except Exception:
                user_shelves = []

    liked_cached = cache_get(f"liked_tracks:{uid}") or []
    if not liked_cached and auth:
        liked_cached = fetch_liked_tracks(auth, ytm_client, uid, False)

    # Combine Liked Music + History + Play Counts into a rich taste seed pool
    ranked = sorted(counts.values(), key=lambda x: x.get("count", 0), reverse=True)
    seed_tracks = []
    seen_seed = set()
    for t in (history[:8] + liked_cached[:12] + [r["track"] for r in ranked[:10] if r.get("track")]):
        vid = t.get("videoId")
        if vid and vid not in seen_seed:
            seen_seed.add(vid)
            seed_tracks.append(t)

    # Build diverse Quick Picks by pulling watch radio from up to 2 different seeds (avoiding 1-artist lock-in)
    quick_picks = []
    qp_seen = set()
    if seed_tracks:
        picks_to_query = seed_tracks[:2] if len(seed_tracks) >= 2 else seed_tracks[:1]
        def _fetch_qp(vid):
            k = f"qp:{vid}"
            c = cache_get(k)
            if c is not None:
                return c
            try:
                w = ytm_public.get_watch_playlist(videoId=vid, radio=True, limit=16)
                out = [t for t in (normalize_ytm_track(x) for x in (w.get("tracks") or [])) if t]
                cache_set(k, out, ttl=600)
                return out
            except Exception:
                return []
        qp_futs = [executor.submit(_fetch_qp, st["videoId"]) for st in picks_to_query]
        lists = [f.result() for f in qp_futs]
        max_len = max((len(x) for x in lists), default=0)
        for i in range(max_len):
            for lst in lists:
                if i < len(lst):
                    tr = lst[i]
                    if tr["videoId"] not in qp_seen:
                        qp_seen.add(tr["videoId"])
                        quick_picks.append(tr)
    if not quick_picks:
        quick_picks = (user_shelves or public_shelves)[0]["contents"][:16] if (user_shelves or public_shelves) else []

    # Deduplicated primary artists for Keep Listening (merges "Plan B ft. X" -> "Plan B", avoids duplicate cover circles)
    artist_counts = {}
    for t in (history + liked_cached[:20]):
        arts = t.get("artists") or []
        if not arts:
            continue
        raw_name = (arts[0].get("name") or "").strip()
        if not raw_name or raw_name.lower() == "unknown":
            continue
        primary = re.split(r"\s+(?:ft\.?|feat\.?|&|x|,)\s+|,\s*", raw_name, maxsplit=1, flags=re.IGNORECASE)[0].strip()
        if not primary:
            continue
        key = primary.lower()
        thumb = t["thumbnails"][-1].get("url", "") if t.get("thumbnails") else ""
        if key not in artist_counts:
            artist_counts[key] = {"name": primary, "count": 0, "thumb": thumb}
        if t in history:
            artist_counts[key]["count"] += 1
        elif artist_counts[key]["count"] == 0:
            artist_counts[key]["count"] = 1
        if not artist_counts[key]["thumb"] and thumb:
            artist_counts[key]["thumb"] = thumb

    keep_artists = sorted(artist_counts.values(), key=lambda x: x["count"], reverse=True)[:10]

    # Forgotten favorites: liked songs not in the most recent 6 plays
    recent_vids = {h.get("videoId") for h in history[:6]}
    forgotten = [t for t in liked_cached if t.get("videoId") and t["videoId"] not in recent_vids][:12]

    resp = {
        "personalized": True,
        "quickPicks": quick_picks[:16],
        "keepArtists": keep_artists,
        "keepTracks": history[:12],
        "speedDial": (history + liked_cached)[:9],
        "forgottenFavorites": forgotten,
        "shelves": user_shelves if user_shelves else [],
    }
    if refreshed and auth:
        resp["refreshed_auth"] = auth
    return jsonify(resp)


def build_more_shelves(uid, page, client_seeds, exclude_ids=None):
    exclude_set = set(exclude_ids or [])
    ck_page = f"more_page_v2:{uid or 'guest'}:{page}:{','.join(client_seeds[:3])}"
    cached = cache_get(ck_page)
    if cached is None:
        tasks = []
        if uid:
            local = load_user_data(uid)
            history = local.get("history", [])
            counts = local.get("play_counts", {})
            liked_cached = cache_get(f"liked_tracks:{uid}") or []
            ranked = sorted(counts.values(), key=lambda x: x.get("count", 0), reverse=True)

            user_tracks = []
            seen_v = set()
            for t in (liked_cached + history + [r["track"] for r in ranked if r.get("track")]):
                vid = t.get("videoId")
                if vid and vid not in seen_v:
                    seen_v.add(vid)
                    user_tracks.append(t)

            if user_tracks:
                pick = user_tracks[(page - 1) % len(user_tracks)]
                liked_vids = {t.get("videoId") for t in liked_cached}
                def fetch_radio(p=pick, is_liked=(pick["videoId"] in liked_vids)):
                    ck = f"more_track_v2:{p['videoId']}"
                    items = cache_get(ck)
                    if items is None:
                        try:
                            w = ytm_public.get_watch_playlist(videoId=p["videoId"], radio=True, limit=25)
                            items = [t for t in (normalize_ytm_track(x) for x in (w.get("tracks") or [])) if t and t["videoId"] != p["videoId"]]
                            cache_set(ck, items, ttl=900)
                        except Exception:
                            items = []
                    label = f"Because you liked {p['title']}" if is_liked else f"Because you listened to {p['title']}"
                    return {"title": label, "contents": items} if items else None
                tasks.append(executor.submit(fetch_radio))

            artist_names = []
            seen_a = set()
            for t in user_tracks:
                for a in t.get("artists", []):
                    raw_a = (a.get("name") or "").strip()
                    primary = re.split(r"\s+(?:ft\.?|feat\.?|&|x|,)\s+|,\s*", raw_a, maxsplit=1, flags=re.IGNORECASE)[0].strip()
                    if primary and primary.lower() != "unknown" and primary.lower() not in seen_a:
                        seen_a.add(primary.lower())
                        artist_names.append(primary)
            for cs in client_seeds:
                if cs.lower() not in seen_a:
                    seen_a.add(cs.lower())
                    artist_names.append(cs)

            if artist_names:
                art = artist_names[(page - 1) % len(artist_names)]
                query_variants = [f"similar to {art}", f"{art} radio mix", f"{art} collaborations", f"best of {art}"]
                q_str = query_variants[(page // max(1, len(artist_names))) % len(query_variants)]
                def fetch_artist(a_name=art, query=q_str):
                    ck = f"more_art_v2:{query.lower()}"
                    items = cache_get(ck)
                    if items is None:
                        try:
                            raw = ytm_public.search(query, filter="songs", limit=22)
                            items = [t for t in (normalize_ytm_track(x) for x in raw) if t]
                            cache_set(ck, items, ttl=900)
                        except Exception:
                            items = []
                    return {"title": f"{a_name} & similar", "contents": items} if items else None
                tasks.append(executor.submit(fetch_artist))

        topics = [
            ("Chill late night vibes", "chill late night music"),
            ("Energy boost", "upbeat workout hits music"),
            ("Latin & Urbano hits", "latin urbano hits music"),
            ("Indie & Alternative", "indie alternative music"),
            ("R&B & Soul", "rnb soul smooth music"),
            ("Throwback classics", "throwback hits music"),
            ("Lo-fi & Focus", "lofi chill beats music"),
            ("Pop favorites", "pop hits music"),
            ("Acoustic & Unplugged", "acoustic chill songs"),
            ("Hip-Hop essentials", "hip hop hits music"),
        ]
        if len(tasks) < 2:
            label, query = topics[(page - 1) % len(topics)]
            def fetch_topic(lbl=label, q=query):
                ck = f"more_pub_v2:{q}"
                items = cache_get(ck)
                if items is None:
                    try:
                        raw = ytm_public.search(q, filter="songs", limit=20)
                        items = [t for t in (normalize_ytm_track(x) for x in raw) if t]
                        cache_set(ck, items, ttl=900)
                    except Exception:
                        items = []
                return {"title": lbl, "contents": items} if items else None
            tasks.append(executor.submit(fetch_topic))

        cached = [r for r in (f.result() for f in tasks) if r]
        cache_set(ck_page, cached, ttl=600)

    filtered = []
    local_seen = set(exclude_set)
    for shelf in cached:
        fresh = []
        for t in shelf.get("contents", []):
            vid = t.get("videoId")
            if vid and vid not in local_seen:
                local_seen.add(vid)
                fresh.append(t)
            if len(fresh) >= 10:
                break
        if len(fresh) >= 3:
            filtered.append({"title": shelf["title"], "contents": fresh})
    return filtered


@app.route("/api/home/more")
def home_infinite_more():
    """Parallelized + background pre-warmed endless 'For You' feed with zero-repeat filtering."""
    _, _, _, uid = get_request_context()
    page = max(1, int(request.args.get("page", 1)))
    seed_param = request.args.get("seeds", "").strip()
    exclude_param = request.args.get("exclude", "").strip()
    client_seeds = [s.strip() for s in seed_param.split(",") if s.strip()]
    exclude_ids = [s.strip() for s in exclude_param.split(",") if s.strip()]

    shelves = build_more_shelves(uid, page, client_seeds, exclude_ids)
    executor.submit(build_more_shelves, uid, page + 1, client_seeds, exclude_ids)
    return jsonify({"page": page, "shelves": shelves})


@app.route("/api/random-mix")
def random_mix():
    _, _, _, uid = get_request_context()
    candidates = []

    if uid:
        local = load_user_data(uid)
        for h in local.get("history", [])[:25]:
            if h.get("videoId"):
                candidates.append(h["videoId"])
        for vid in list(local.get("play_counts", {}).keys())[:35]:
            if vid not in candidates:
                candidates.append(vid)

    if not candidates:
        for s in get_public_home_shelves():
            for c in s.get("contents", []):
                if c.get("videoId"):
                    candidates.append(c["videoId"])

    if not candidates:
        try:
            raw = ytm_public.search("top hits music", filter="songs", limit=20)
            tracks = [t for t in (normalize_ytm_track(x) for x in raw) if t]
            random.shuffle(tracks)
            return jsonify({"tracks": tracks})
        except Exception as e:
            return jsonify({"error": str(e)}), 400

    seed = random.choice(candidates)
    try:
        watch = ytm_public.get_watch_playlist(videoId=seed, radio=True, limit=25)
        tracks = [t for t in (normalize_ytm_track(x) for x in (watch.get("tracks") or [])) if t]
        if len(tracks) > 3:
            discovered = tracks[1:]
            random.shuffle(discovered)
            tracks = discovered + [tracks[0]]
        return jsonify({"tracks": tracks})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/api/radio/<video_id>")
def get_radio(video_id):
    ck = f"radio:{video_id}"
    cached = cache_get(ck)
    if cached:
        return jsonify({"tracks": cached})
    try:
        watch = ytm_public.get_watch_playlist(videoId=video_id, radio=True, limit=25)
        tracks = [t for t in (normalize_ytm_track(x) for x in (watch.get("tracks") or [])) if t]
        cache_set(ck, tracks, ttl=600)
        return jsonify({"tracks": tracks})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/api/suggestions/<playlist_id>")
def playlist_suggestions(playlist_id):
    auth, _, _, uid = get_request_context()
    seed_ids = []
    existing = set()
    if auth and playlist_id not in ("LM", "TOP100", "CACHED", "DOWNLOADED"):
        r = yt_api("GET", "playlistItems", auth, params={"part": "contentDetails", "playlistId": playlist_id, "maxResults": 15})
        if r.ok:
            for it in r.json().get("items", []):
                vid = it.get("contentDetails", {}).get("videoId")
                if vid:
                    existing.add(vid)
                    seed_ids.append(vid)
    if not seed_ids and uid:
        local = load_user_data(uid)
        seed_ids = [h["videoId"] for h in local.get("history", [])[:5] if h.get("videoId")]
    if not seed_ids:
        return jsonify({"tracks": []})

    seed = random.choice(seed_ids[:5])
    try:
        watch = ytm_public.get_watch_playlist(videoId=seed, radio=True, limit=18)
        tracks = [t for t in (normalize_ytm_track(x) for x in (watch.get("tracks") or [])) if t and t["videoId"] not in existing]
        return jsonify({"tracks": tracks[:10]})
    except Exception:
        return jsonify({"tracks": []})



@app.route("/api/artist")
def get_artist_page():
    name = request.args.get("name", "").strip()
    browse_id = request.args.get("id", "").strip()
    if not name and not browse_id:
        return jsonify({"error": "Missing artist"}), 400

    clean_name = re.split(r"\s+(?:ft\.?|feat\.?|&|x)\s+|,\s*", name, maxsplit=1, flags=re.IGNORECASE)[0].strip() if name else ""
    ck = f"artist:{browse_id or clean_name.lower()}"
    cached = cache_get(ck)
    if cached:
        return jsonify(cached)

    try:
        if not browse_id and clean_name:
            found = ytm_public.search(clean_name, filter="artists", limit=5)
            for cand in found or []:
                bid = cand.get("browseId")
                if bid:
                    browse_id = bid
                    break

        if browse_id:
            art = ytm_public.get_artist(browse_id)
            thumbs = art.get("thumbnails") or []
            thumb = thumbs[-1].get("url", "") if thumbs else ""

            songs = []
            for s in (art.get("songs", {}).get("results") or []):
                norm = normalize_ytm_track(s)
                if norm:
                    songs.append(norm)
            if not songs and clean_name:
                raw_s = ytm_public.search(clean_name, filter="songs", limit=15)
                songs = [t for t in (normalize_ytm_track(x) for x in raw_s) if t]

            albums = []
            for section in ("albums", "singles"):
                for a in (art.get(section, {}).get("results") or []):
                    bid = a.get("browseId") or a.get("playlistId")
                    if bid:
                        ath = a.get("thumbnails") or []
                        albums.append({
                            "browseId": bid,
                            "title": a.get("title", "Album"),
                            "year": a.get("year", ""),
                            "type": "Single" if section == "singles" else "Album",
                            "thumbnail": ath[-1].get("url", "") if ath else "",
                        })

            related = []
            for r in (art.get("related", {}).get("results") or []):
                rth = r.get("thumbnails") or []
                if r.get("title"):
                    related.append({
                        "browseId": r.get("browseId", ""),
                        "name": r.get("title"),
                        "subscribers": r.get("subscribers", ""),
                        "thumbnail": rth[-1].get("url", "") if rth else "",
                    })

            res = {
                "browseId": browse_id,
                "name": art.get("name") or clean_name,
                "subscribers": art.get("subscribers") or "",
                "description": (art.get("description") or "")[:260],
                "thumbnail": thumb,
                "songs": songs[:20],
                "albums": albums[:16],
                "related": related[:12],
            }
            cache_set(ck, res, ttl=1800)
            return jsonify(res)

        raw_s = ytm_public.search(clean_name or name, filter="songs", limit=20)
        songs = [t for t in (normalize_ytm_track(x) for x in raw_s) if t]
        thumb = songs[0]["thumbnails"][-1]["url"] if songs and songs[0].get("thumbnails") else ""
        res = {
            "browseId": "",
            "name": clean_name or name,
            "subscribers": "",
            "description": "",
            "thumbnail": thumb,
            "songs": songs,
            "albums": [],
            "related": [],
        }
        cache_set(ck, res, ttl=900)
        return jsonify(res)
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route("/api/search")
def search():
    q = request.args.get("q", "").strip()
    kind = request.args.get("type", "songs")
    if kind not in ("songs", "albums", "artists", "playlists"):
        kind = "songs"
    if not q:
        return jsonify([])
    key = f"search:{kind}:{q.lower()}"
    cached = cache_get(key)
    if cached is not None:
        return jsonify(cached)
    try:
        raw = ytm_public.search(q, filter=kind, limit=25)
        if kind == "songs":
            res = [t for t in (normalize_ytm_track(x) for x in raw) if t]
        else:
            res = raw
        cache_set(key, res, ttl=300)
        return jsonify(res)
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/api/playlist/<playlist_id>")
def get_playlist(playlist_id):
    auth, refreshed, ytm_cookie, uid = get_request_context()
    ytm_client = get_ytm_client(ytm_cookie)

    if playlist_id == "CACHED":
        if not uid:
            return jsonify({"playlistId": "CACHED", "title": "Cached", "owned": False, "tracks": []})
        local = load_user_data(uid)
        return jsonify({"playlistId": "CACHED", "title": "Cached", "owned": False, "tracks": local.get("history", [])[:60]})

    if playlist_id == "TOP100":
        if not uid:
            return jsonify({"playlistId": "TOP100", "title": "My top 100", "owned": False, "tracks": []})
        local = load_user_data(uid)
        counts = local.get("play_counts", {})
        ranked = sorted([v for v in counts.values() if v.get("count", 0) > 0], key=lambda x: x.get("count", 0), reverse=True)
        tracks = [r["track"] for r in ranked[:100] if r.get("track", {}).get("videoId")]
        return jsonify({"playlistId": "TOP100", "title": "My top 100", "owned": False, "tracks": tracks})

    if playlist_id == "LM":
        if not uid:
            return jsonify({"error": "Sign in required"}), 401
        tracks = fetch_liked_tracks(auth, ytm_client, uid, False)
        resp = {"playlistId": "LM", "title": "Liked songs", "owned": False, "tracks": tracks}
        if refreshed and auth:
            resp["refreshed_auth"] = auth
        return jsonify(resp)

    if auth:
        f_meta = executor.submit(yt_api, "GET", "playlists", auth, {"part": "snippet,status", "id": playlist_id})
        f_items = executor.submit(yt_api, "GET", "playlistItems", auth, {"part": "snippet,contentDetails", "playlistId": playlist_id, "maxResults": 50})
        meta_res = f_meta.result()
        items_res = f_items.result()
        if meta_res.ok and meta_res.json().get("items"):
            meta = meta_res.json()["items"][0]
            snip = meta.get("snippet", {})
            thumbs = snip.get("thumbnails", {})
            thumb = (thumbs.get("high") or thumbs.get("medium") or thumbs.get("default") or {}).get("url", "")
            raw_items = items_res.json().get("items", []) if items_res.ok else []
            vids = [it.get("snippet", {}).get("resourceId", {}).get("videoId") for it in raw_items]
            details = fetch_video_details_map(auth, vids)

            tracks = []
            for it in raw_items:
                vid = it.get("snippet", {}).get("resourceId", {}).get("videoId")
                if not vid or it.get("snippet", {}).get("title") in ("Deleted video", "Private video"):
                    continue
                vmeta = details.get(vid)
                tr = format_yt_video(vmeta, playlist_item_id=it["id"]) if vmeta else format_yt_video(it, playlist_item_id=it["id"])
                tracks.append(tr)

            resp = {
                "playlistId": playlist_id,
                "title": snip.get("title", "Playlist"),
                "description": snip.get("description", ""),
                "privacy": meta.get("status", {}).get("privacyStatus", "private"),
                "thumbnail": thumb,
                "owned": True,
                "tracks": tracks,
            }
            if refreshed and auth:
                resp["refreshed_auth"] = auth
            return jsonify(resp)

    try:
        client = ytm_client or ytm_public
        if playlist_id.startswith("MPREb_"):
            alb = client.get_album(playlist_id)
            tracks = [t for t in (normalize_ytm_track(x) for x in (alb.get("tracks") or [])) if t]
            thumb = (alb.get("thumbnails") or [{}])[-1].get("url", "")
            for tr in tracks:
                if not tr.get("thumbnails") and thumb:
                    tr["thumbnails"] = [{"url": thumb}]
            return jsonify({
                "playlistId": playlist_id,
                "title": alb.get("title", "Album"),
                "description": alb.get("year", ""),
                "thumbnail": thumb,
                "owned": False,
                "tracks": tracks,
            })
        pl = client.get_playlist(playlist_id, limit=100)
        tracks = [t for t in (normalize_ytm_track(x) for x in (pl.get("tracks") or [])) if t]
        thumb = (pl.get("thumbnails") or [{}])[-1].get("url", "")
        return jsonify({
            "playlistId": playlist_id,
            "title": pl.get("title", "Playlist"),
            "description": pl.get("description", ""),
            "thumbnail": thumb,
            "owned": False,
            "tracks": tracks,
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/api/playlists", methods=["POST"])
def create_playlist():
    auth, refreshed, _, uid = get_request_context()
    if not auth or not uid:
        return jsonify({"error": "Sign in required"}), 401
    body = request.get_json() or {}
    res = yt_api("POST", "playlists", auth, params={"part": "snippet,status"}, body={
        "snippet": {"title": body.get("title", "New Playlist"), "description": body.get("description", "")},
        "status": {"privacyStatus": body.get("privacy", "private")},
    })
    if not res.ok:
        return jsonify({"error": res.text}), 400
    created = res.json()
    local = load_user_data(uid)
    if created.get("id") and created["id"] not in local["metrolist_playlists"]:
        local["metrolist_playlists"].append(created["id"])
        save_user_data(uid, local)
    resp = {"playlist": created}
    if refreshed:
        resp["refreshed_auth"] = auth
    return jsonify(resp)


@app.route("/api/playlists/<playlist_id>", methods=["PUT", "DELETE"])
def modify_playlist(playlist_id):
    auth, refreshed, _, _ = get_request_context()
    if not auth:
        return jsonify({"error": "Sign in required"}), 401
    if request.method == "DELETE":
        res = yt_api("DELETE", "playlists", auth, params={"id": playlist_id})
        if not res.ok:
            return jsonify({"error": res.text}), 400
        resp = {"ok": True}
        if refreshed:
            resp["refreshed_auth"] = auth
        return jsonify(resp)

    body = request.get_json() or {}
    res = yt_api("PUT", "playlists", auth, params={"part": "snippet,status"}, body={
        "id": playlist_id,
        "snippet": {"title": body.get("title", "Playlist"), "description": body.get("description", "")},
        "status": {"privacyStatus": body.get("privacy", "private")},
    })
    if not res.ok:
        return jsonify({"error": res.text}), 400
    resp = {"ok": True}
    if refreshed:
        resp["refreshed_auth"] = auth
    return jsonify(resp)


@app.route("/api/playlists/<playlist_id>/items", methods=["POST"])
def add_to_playlist(playlist_id):
    auth, refreshed, _, _ = get_request_context()
    if not auth:
        return jsonify({"error": "Sign in required"}), 401
    body = request.get_json() or {}
    res = yt_api("POST", "playlistItems", auth, params={"part": "snippet"}, body={
        "snippet": {
            "playlistId": playlist_id,
            "resourceId": {"kind": "youtube#video", "videoId": body["videoId"]},
        }
    })
    if not res.ok:
        return jsonify({"error": res.text}), 400
    cache_set(f"pl_sample:{playlist_id}", None, ttl=1)
    resp = {"item": res.json()}
    if refreshed:
        resp["refreshed_auth"] = auth
    return jsonify(resp)


@app.route("/api/playlist-items/<item_id>", methods=["PUT", "DELETE"])
def modify_playlist_item(item_id):
    auth, refreshed, _, _ = get_request_context()
    if not auth:
        return jsonify({"error": "Sign in required"}), 401
    if request.method == "DELETE":
        res = yt_api("DELETE", "playlistItems", auth, params={"id": item_id})
        if not res.ok:
            return jsonify({"error": res.text}), 400
        resp = {"ok": True}
        if refreshed:
            resp["refreshed_auth"] = auth
        return jsonify(resp)

    body = request.get_json() or {}
    res = yt_api("PUT", "playlistItems", auth, params={"part": "snippet"}, body={
        "id": item_id,
        "snippet": {
            "playlistId": body["playlistId"],
            "position": int(body["position"]),
            "resourceId": {"kind": "youtube#video", "videoId": body["videoId"]},
        }
    })
    if not res.ok:
        return jsonify({"error": res.text}), 400
    resp = {"ok": True}
    if refreshed:
        resp["refreshed_auth"] = auth
    return jsonify(resp)


@app.route("/api/like", methods=["POST"])
def rate_video():
    auth, refreshed, _, uid = get_request_context()
    if not auth:
        return jsonify({"error": "Sign in required"}), 401
    body = request.get_json() or {}
    rating = "like" if body.get("like", True) else "none"
    res = yt_api("POST", "videos/rate", auth, params={"id": body["videoId"], "rating": rating})
    if not res.ok:
        return jsonify({"error": res.text}), 400
    if uid:
        cache_set(f"liked_tracks:{uid}", None, ttl=1)
    resp = {"ok": True}
    if refreshed:
        resp["refreshed_auth"] = auth
    return jsonify(resp)


@app.route("/api/history", methods=["GET", "POST", "DELETE"])
def history_route():
    _, _, _, uid = get_request_context()
    if not uid:
        return jsonify([]) if request.method == "GET" else jsonify({"ok": False}), (200 if request.method == "GET" else 401)
    if request.method == "POST":
        record_play(uid, request.get_json() or {})
        return jsonify({"ok": True})
    if request.method == "DELETE":
        data = load_user_data(uid)
        data["history"] = []
        save_user_data(uid, data)
        return jsonify({"ok": True})
    return jsonify(load_user_data(uid).get("history", []))


@app.route("/api/stats")
def stats_route():
    _, _, _, uid = get_request_context()
    if not uid:
        return jsonify({"totalPlays": 0, "totalMinutes": 0, "uniqueArtists": 0, "uniqueTracks": 0, "uniqueAlbums": 0, "topSongs": [], "topArtists": []})

    rng = request.args.get("range", "all")
    data = load_user_data(uid)
    counts = data.get("play_counts", {})
    events = data.get("play_events", [])
    now = int(time.time())
    cutoff = (now - 7 * 86400) if rng == "week" else ((now - 30 * 86400) if rng == "month" else 0)

    song_tally = {}
    total_plays = 0
    total_sec = 0

    if events and cutoff > 0:
        for ev in events:
            if ev.get("ts", 0) >= cutoff:
                vid = ev.get("videoId")
                if vid in counts:
                    total_plays += 1
                    total_sec += ev.get("sec", 180)
                    song_tally[vid] = song_tally.get(vid, 0) + 1
    else:
        for vid, entry in counts.items():
            c = entry.get("count", 0)
            if c > 0:
                total_plays += c
                total_sec += c * (entry.get("track", {}).get("durationSec") or 180)
                song_tally[vid] = c

    artists_map = {}
    albums_set = set()
    top_songs = []

    for vid, play_c in sorted(song_tally.items(), key=lambda x: x[1], reverse=True):
        entry = counts.get(vid)
        if not entry or not entry.get("track"):
            continue
        tr = entry["track"]
        top_songs.append({"count": play_c, "track": tr})
        thumb = (tr.get("thumbnails") or [{}])[-1].get("url", "")
        if tr.get("album"):
            albums_set.add(tr["album"])
        for a in tr.get("artists", []):
            name = a.get("name")
            if name and name != "Unknown":
                cur = artists_map.get(name, {"name": name, "plays": 0, "thumb": thumb})
                cur["plays"] += play_c
                if not cur["thumb"] and thumb:
                    cur["thumb"] = thumb
                artists_map[name] = cur

    top_artists = sorted(artists_map.values(), key=lambda x: x["plays"], reverse=True)[:12]
    return jsonify({
        "totalPlays": total_plays,
        "totalMinutes": round(total_sec / 60),
        "uniqueArtists": len(artists_map),
        "uniqueTracks": len(top_songs),
        "uniqueAlbums": len(albums_set),
        "topSongs": top_songs[:20],
        "topArtists": top_artists,
    })


@app.route("/api/backup", methods=["GET", "POST"])
def backup_route():
    _, _, _, uid = get_request_context()
    if not uid:
        return jsonify({"error": "Sign in required"}), 401
    if request.method == "POST":
        body = request.get_json() or {}
        if isinstance(body.get("history"), list) and isinstance(body.get("play_counts"), dict):
            save_user_data(uid, body)
            return jsonify({"ok": True})
        return jsonify({"error": "Invalid backup file"}), 400
    return jsonify(load_user_data(uid))


@app.route("/api/room/create", methods=["POST"])
def room_create():
    body = request.get_json() or {}
    host_name = (body.get("username") or "Host").strip()[:24]
    code = "".join(random.choices(string.ascii_uppercase + string.digits, k=6))
    with _rooms_lock:
        _rooms[code] = {
            "code": code,
            "host": host_name,
            "track": body.get("track"),
            "playing": bool(body.get("playing")),
            "position": float(body.get("position") or 0),
            "updatedAt": time.time(),
            "listeners": [host_name],
        }
    return jsonify(_rooms[code])


@app.route("/api/room/<code>", methods=["GET", "POST", "DELETE"])
def room_state(code):
    code = code.upper().strip()
    with _rooms_lock:
        room = _rooms.get(code)
        if not room:
            return jsonify({"error": "Room not found"}), 404
        if request.method == "DELETE":
            _rooms.pop(code, None)
            return jsonify({"ok": True})
        if request.method == "POST":
            body = request.get_json() or {}
            if body.get("joinUser"):
                u = str(body["joinUser"]).strip()[:24]
                if u and u not in room["listeners"]:
                    room["listeners"].append(u)
            if "track" in body:
                room["track"] = body["track"]
            if "playing" in body:
                room["playing"] = bool(body["playing"])
            if "position" in body:
                room["position"] = float(body["position"] or 0)
            room["updatedAt"] = time.time()
            return jsonify(room)
        snap = dict(room)
        snap["livePosition"] = snap["position"] + (max(0.0, time.time() - snap["updatedAt"]) if snap["playing"] else 0.0)
        return jsonify(snap)


@app.route("/api/lyrics")
def get_lyrics():
    title = request.args.get("title", "").strip()
    artist = request.args.get("artist", "").strip()
    vid = request.args.get("videoId", "").strip()
    key = f"lyrics:{vid or title}:{artist}"
    cached = cache_get(key)
    if cached:
        return jsonify(cached)

    try:
        r = requests.get("https://lrclib.net/api/search", params={"q": f"{title} {artist}"}, timeout=6)
        if r.ok and r.json():
            best = r.json()[0]
            res = {"synced": best.get("syncedLyrics") or "", "plain": best.get("plainLyrics") or ""}
            if res["synced"] or res["plain"]:
                cache_set(key, res, ttl=3600)
                return jsonify(res)
    except Exception:
        pass

    if vid:
        try:
            watch = ytm_public.get_watch_playlist(videoId=vid)
            lid = watch.get("lyrics")
            if lid:
                lyr = ytm_public.get_lyrics(lid)
                res = {"synced": "", "plain": lyr.get("lyrics", "")}
                cache_set(key, res, ttl=3600)
                return jsonify(res)
        except Exception:
            pass

    return jsonify({"synced": "", "plain": "No lyrics available"})


@app.route("/api/cover")
def cover_proxy():
    url = request.args.get("url", "")
    if not url.startswith("https://"):
        return "", 400
    ck = f"cover:{url}"
    cached = cache_get(ck)
    if cached:
        return Response(cached[0], mimetype=cached[1], headers={"Cache-Control": "public, max-age=86400"})
    try:
        r = requests.get(url, timeout=8)
        if r.ok:
            ctype = r.headers.get("Content-Type", "image/jpeg")
            cache_set(ck, (r.content, ctype), ttl=3600)
            return Response(r.content, mimetype=ctype, headers={"Cache-Control": "public, max-age=86400"})
    except Exception:
        pass
    return "", 404


def _safe_prefetch(video_id):
    try:
        resolve_stream_info(video_id)
    except Exception:
        pass


@app.route("/api/prefetch/<video_id>", methods=["POST"])
def prefetch_stream(video_id):
    executor.submit(_safe_prefetch, video_id)
    return jsonify({"ok": True})


@app.route("/api/stream/<video_id>")
def stream_audio(video_id):
    try:
        return redirect(resolve_stream_info(video_id)["url"])
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/audio/<video_id>")
def proxy_audio(video_id):
    try:
        info = resolve_stream_info(video_id)
        req_headers = dict(info.get("headers") or {"User-Agent": "Mozilla/5.0"})
        if request.headers.get("Range"):
            req_headers["Range"] = request.headers["Range"]
        upstream = requests.get(info["url"], headers=req_headers, stream=True, timeout=15)

        if upstream.status_code in (403, 404, 410) or upstream.status_code >= 500:
            upstream.close()
            info = resolve_stream_info(video_id, force_refresh=True)
            req_headers = dict(info.get("headers") or {"User-Agent": "Mozilla/5.0"})
            if request.headers.get("Range"):
                req_headers["Range"] = request.headers["Range"]
            upstream = requests.get(info["url"], headers=req_headers, stream=True, timeout=15)

        if upstream.status_code not in (200, 206):
            code = upstream.status_code
            upstream.close()
            return jsonify({"error": f"Upstream audio error {code}"}), 502

        resp_headers = {
            "Content-Type": upstream.headers.get("Content-Type", info["mime"]),
            "Accept-Ranges": "bytes",
            "Cache-Control": "public, max-age=86400",
        }
        if upstream.headers.get("Content-Length"):
            resp_headers["Content-Length"] = upstream.headers["Content-Length"]
        if upstream.headers.get("Content-Range"):
            resp_headers["Content-Range"] = upstream.headers["Content-Range"]

        def generate():
            try:
                for chunk in upstream.iter_content(chunk_size=65536):
                    if chunk:
                        yield chunk
            finally:
                upstream.close()

        return Response(stream_with_context(generate()), status=upstream.status_code, headers=resp_headers)
    except Exception as e:
        return jsonify({"error": str(e)}), 502


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 7860)), threaded=True)
