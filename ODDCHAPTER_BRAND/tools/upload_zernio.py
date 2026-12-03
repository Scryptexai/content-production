#!/usr/bin/env python3
"""
upload_zernio.py — unggah satu episode ke YouTube lewat API Zernio.

    python3 tools/upload_zernio.py --request queue/B05-S01.json --validate-request
    python3 tools/upload_zernio.py --request queue/B05-S01.json --send

Rilis baru wajib melalui satu antrean yang sudah diotorisasi, bertimestamp masa
depan Asia/Jakarta, dan berjarak 3--5 jam dari rilis batch yang masih tertunda.

Kenapa lewat Zernio dan bukan YouTube Data API langsung: satu endpoint untuk
video/Shorts, tanpa OAuth app review, tanpa kuota 10.000 unit per hari yang
harus dikelola sendiri. Kontraknya (dibaca dari docs.zernio.com, 2026-11-08):

  1. POST /v1/media/presign        {filename, contentType, size}
       → {uploadUrl, publicUrl, key, expiresIn}
  2. PUT  <uploadUrl>              isi file mentah
  3. POST /v1/posts                {content, tags, mediaItems, platforms,
                                    scheduledFor, timezone}; rilis baru tidak
                                    pernah memakai publishNow
       → {post: {_id, status, platforms:[{platformPostUrl}]}}

Kredensial (jangan pernah ditulis di repo):
  ZERNIO_API_KEY               API key dari dashboard Zernio
  ZERNIO_YOUTUBE_ACCOUNT_ID    accountId kanal YouTube yang sudah terhubung
  ZERNIO_PLAYLIST_ID           opsional, playlist tujuan

Metadata per episode: 11_CONTENT/06_UPLOAD/EPxx.json
"""

import argparse
import hashlib
from datetime import datetime, timedelta, timezone
import json
import mimetypes
import os
import pathlib
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
META_DIR = ROOT / "11_CONTENT" / "06_UPLOAD"
LOG_DIR = ROOT / "11_CONTENT" / "06_UPLOAD" / "upload-log"
QUEUE_DIR = ROOT / "11_CONTENT" / "06_UPLOAD" / "queue"

# A schedule closer than this can turn into an immediate public post while the
# runner is still fetching the Drive master. It is deliberately a hard stop.
SCHEDULE_MIN_LEAD_MINUTES = 90
RELEASE_TIMEZONE = "Asia/Jakarta"

API = os.environ.get("ZERNIO_API_BASE", "https://zernio.com/api/v1").rstrip("/")
VIDEO_LIMIT = 5 * 1024 ** 3          # presign: maks 5 GB
THUMB_LIMIT = 2 * 1024 ** 2          # YouTube: maks 2 MB untuk thumbnail kustom


def fail(msg):
    print(f"::error::{msg}" if os.environ.get("GITHUB_ACTIONS") else f"GAGAL: {msg}")
    raise SystemExit(1)


def api_post(path, payload, key, timeout=120, extra_headers=None, attempts=4):
    """POST JSON. 409/429/5xx dicoba ulang dengan header yang sama persis.

    Zernio membuat post dalam <Idempotency-Key> selama 24 jam: percobaan ulang
    dengan kunci yang sama mengembalikan post yang sudah ada (HTTP 200), bukan
    membuat video kedua. Itu satu-satunya cara aman mengulang setelah timeout,
    karena kita tidak pernah tahu apakah request pertama sampai.
    """
    body = json.dumps(payload).encode("utf-8")
    headers = {"Authorization": f"Bearer {key}",
               "Content-Type": "application/json",
               "Accept": "application/json"}
    headers.update(extra_headers or {})

    for attempt in range(1, attempts + 1):
        req = urllib.request.Request(f"{API}{path}", data=body, method="POST", headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                data = json.loads(r.read().decode("utf-8") or "{}")
                data["_http_status"] = r.status
                return data
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")[:900]
            retry_after = e.headers.get("Retry-After") if e.headers else None
            transient = e.code in (409, 429, 500, 502, 503, 504)
            if transient and attempt < attempts:
                wait = float(retry_after) if (retry_after or "").strip().isdigit() else 2 ** attempt
                print(f"  HTTP {e.code} · coba lagi dalam {wait:.0f} dtk "
                      f"(percobaan {attempt}/{attempts}) · {detail[:160]}")
                time.sleep(wait)
                continue
            if e.code == 401:
                fail(f"POST {path} → 401 Unauthorized. ZERNIO_API_KEY salah atau dicabut. {detail}")
            if e.code == 403:
                fail(f"POST {path} → 403. API key ini tidak punya akses ke accountId "
                     f"tersebut. {detail}")
            if e.code == 400 and "accountId" in detail:
                fail(f"POST {path} → 400. accountId tidak dikenal Zernio — cek "
                     f"GET /v1/profiles dan perbarui secret. {detail}")
            fail(f"POST {path} → HTTP {e.code}: {detail}")
        except urllib.error.URLError as e:
            if attempt < attempts:
                wait = 2 ** attempt
                print(f"  jaringan gagal ({e.reason}) · coba lagi dalam {wait} dtk")
                time.sleep(wait)
                continue
            fail(f"POST {path} → jaringan gagal: {e.reason}. Post mungkin sudah dibuat; "
                 f"periksa dashboard Zernio sebelum menjalankan ulang.")


def put_file(upload_url, path):
    data = path.read_bytes()
    req = urllib.request.Request(
        upload_url, data=data, method="PUT",
        headers={"Content-Type": mimetypes.guess_type(path.name)[0] or "application/octet-stream",
                 "Content-Length": str(len(data))},
    )
    try:
        with urllib.request.urlopen(req, timeout=900) as r:
            if r.status not in (200, 201, 204):
                fail(f"PUT {upload_url[:60]}… → HTTP {r.status}")
    except urllib.error.HTTPError as e:
        fail(f"PUT unggah media → HTTP {e.code}: {e.read().decode('utf-8', 'replace')[:400]}")


def upload_media(path, key, kind):
    """presign → PUT → publicUrl. kind cuma untuk pesan log."""
    size = path.stat().st_size
    limit = VIDEO_LIMIT if kind == "video" else THUMB_LIMIT
    if size > limit:
        fail(f"{path.name}: {size / 1024 ** 2:.1f} MB, batas {limit / 1024 ** 2:.0f} MB untuk {kind}")
    ctype = "video/mp4" if kind == "video" else "image/jpeg"
    presigned = api_post("/media/presign",
                         {"filename": path.name, "contentType": ctype, "size": size}, key)
    put_file(presigned["uploadUrl"], path)
    print(f"  {kind:9s} {path.name}  {size / 1024 ** 2:6.1f} MB → {presigned['publicUrl']}")
    return presigned["publicUrl"]


def idempotency_key(ep, meta, suffix=""):
    """Kunci tetap per episode+file: aman diulang, tidak bisa jadi dua video.

    Berbasis sha256 master (bukan waktu), jadi menjalankan ulang workflow untuk
    file yang sama akan mengembalikan post yang sama selama 24 jam. Render baru
    menghasilkan hash baru — dan memang boleh jadi video baru.
    """
    basis = (meta.get("sha256") or "") + "|" + meta.get("title", "") + "|" + suffix
    digest = hashlib.sha256(basis.encode("utf-8")).hexdigest()[:32]
    return f"oddc-{ep.lower()}-{digest}"


def api_get(path, key, timeout=60):
    req = urllib.request.Request(f"{API}{path}", method="GET",
                                 headers={"Authorization": f"Bearer {key}",
                                          "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode("utf-8") or "{}")
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:400]
        fail(f"GET {path} → HTTP {e.code}: {detail}. Kalau 401, ZERNIO_API_KEY salah.")


def api_delete(path, key, timeout=60):
    """DELETE satu post. Dipakai untuk membatalkan post yang MASIH terjadwal.

    Post yang sudah tayang tidak bisa dihapus (dokumentasi Zernio): kalau ini
    dipanggil untuk post terbit, jawabannya akan error dan itu memang benar —
    video di YouTube harus dihapus dari YouTube, bukan dari sini.
    """
    req = urllib.request.Request(f"{API}{path}", method="DELETE",
                                 headers={"Authorization": f"Bearer {key}",
                                          "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            body = r.read().decode("utf-8", "replace")
            return {"_http_status": r.status, "body": body}
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:400]
        fail(f"DELETE {path} → HTTP {e.code}: {detail}")
    except urllib.error.URLError as e:
        fail(f"DELETE {path} → jaringan gagal: {e.reason}. Cek dashboard sebelum mengulang.")


def cancel_post(post_id):
    """Batalkan post terjadwal. Tidak menyentuh buku besar."""
    key = (os.environ.get("ZERNIO_API_KEY", "").strip()
           or os.environ.get("ZERNIO_KEY", "").strip())
    if not key:
        fail("ZERNIO_API_KEY kosong.")
    print(f"batalkan post {post_id}")
    res = api_delete(f"/posts/{post_id}", key)
    print(f"  HTTP {res['_http_status']} · {res['body'][:300]}")
    print(f"::notice title=BATAL::{post_id} dibatalkan (HTTP {res['_http_status']})")
    return 0


def discover_accounts(key, platform="youtube"):
    """Cari akun (default YouTube) dari API, bukan dari tebakan di secret.

    Bentuk respons Zernio berbeda antar endpoint (/accounts datar, /profiles
    berisi platforms[]), jadi keduanya dicoba dan hasilnya disamaratakan.
    """
    out = []
    for path in ("/accounts", "/profiles"):
        try:
            data = api_get(path, key)
        except SystemExit:
            continue
        raw = data.get("accounts") or data.get("profiles") or data.get("data") or []
        if isinstance(raw, dict):
            raw = raw.get("accounts") or raw.get("profiles") or []
        for item in raw if isinstance(raw, list) else []:
            if not isinstance(item, dict):
                continue
            if (item.get("platform") or "").lower() == platform:
                out.append(item)
            for child in (item.get("platforms") or item.get("accounts") or []):
                if isinstance(child, dict) and (child.get("platform") or "").lower() == platform:
                    merged = {**item, **child}
                    merged.setdefault("profileName", item.get("name"))
                    out.append(merged)
        if out:
            break
    seen, uniq = set(), []
    for acc in out:
        aid = acc.get("accountId") or acc.get("_id") or acc.get("id")
        if not aid or aid in seen:
            continue
        if acc.get("isActive") is False or acc.get("status") == "inactive":
            continue
        seen.add(aid)
        uniq.append({
            "accountId": aid,
            "name": acc.get("username") or acc.get("name") or acc.get("handle") or "?",
            "profile": acc.get("profileName") or acc.get("profile") or "-",
        })
    return uniq


def resolve_account(key, want=None, platform="youtube"):
    """env → permintaan → pencarian otomatis. Yang terakhir jadi andalan."""
    want = (want or os.environ.get("ZERNIO_YOUTUBE_ACCOUNT_ID", "")).strip()
    accounts = discover_accounts(key, platform)
    ids = {a["accountId"] for a in accounts}

    if want and want in ids:
        return want
    if want and not ids:
        print(f"  ! daftar akun tidak terbaca; memakai ZERNIO_YOUTUBE_ACCOUNT_ID={want}")
        return want
    if want and want not in ids:
        print(f"  ! ZERNIO_YOUTUBE_ACCOUNT_ID={want} tidak ada di akun Zernio; "
              f"memakai akun yang ditemukan otomatis.")
    if not accounts:
        fail(f"Tidak ada akun {platform} di API key ini. Hubungkan kanal dulu: "
             f"Zernio → Accounts → Connect → {platform}.")
    chosen = accounts[0]
    print(f"  akun {platform} dipakai: {chosen['accountId']} ({chosen['name']})")
    return chosen["accountId"]


def check_account():
    """Sebelum 20 MB diunggah: pastikan key hidup dan kanal YouTube-nya ketemu."""
    key = os.environ.get("ZERNIO_API_KEY", "").strip() or os.environ.get("ZERNIO_KEY", "").strip()
    if not key:
        fail("ZERNIO_API_KEY kosong. Di Actions: Settings → Secrets → Actions.")
    accounts = discover_accounts(key)
    if not accounts:
        fail("API key hidup, tapi tidak ada akun YouTube yang tersambung.")
    print(f"  {len(accounts)} akun YouTube di API key ini:")
    want = os.environ.get("ZERNIO_YOUTUBE_ACCOUNT_ID", "").strip()
    for acc in accounts:
        mark = "  ← dipakai" if acc["accountId"] == want else ""
        print(f"    {acc['accountId']}  {acc['name']}  [{acc['profile']}]{mark}")
    if want and want not in {a["accountId"] for a in accounts}:
        print("  ! secret ZERNIO_YOUTUBE_ACCOUNT_ID tidak cocok — akun pertama akan "
              "dipakai otomatis, jadi unggahan tetap jalan.")
    print("  siap.")


# ---------- buku besar: mencegah satu episode terunggah dua kali ----------
LEDGER = ROOT / "11_CONTENT" / "06_UPLOAD" / "published.json"


def load_ledger():
    if not LEDGER.exists():
        return {}
    try:
        data = json.loads(LEDGER.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return {}
    return data if isinstance(data, dict) else {}


def save_ledger(ledger):
    LEDGER.write_text(json.dumps(ledger, ensure_ascii=False, indent=2, sort_keys=True) + "\n",
                      encoding="utf-8")


def load_request(path):
    req = json.loads(pathlib.Path(path).read_text(encoding="utf-8"))
    ep = req.get("episode")
    if not ep:
        fail(f"{path}: tidak ada field 'episode'")
    return ep, req


def parse_scheduled_for(value, timezone_name=RELEASE_TIMEZONE):
    """Return an aware UTC instant for a queue schedule.

    Queue records normally use a local, offset-free ISO-8601 timestamp paired
    with ``Asia/Jakarta``. An offset-bearing timestamp is also unambiguous and
    is accepted, then normalized before any comparison. The parser never uses
    the runner's local timezone.
    """
    if not isinstance(value, str) or not value.strip():
        raise ValueError("scheduledFor harus berupa waktu ISO-8601 yang tidak kosong")
    try:
        parsed = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
    except ValueError as exc:
        raise ValueError(f"scheduledFor tidak dapat dibaca: {exc}") from exc
    try:
        zone = ZoneInfo(timezone_name)
    except ZoneInfoNotFoundError as exc:
        raise ValueError(f"timezone tidak dikenali: {timezone_name!r}") from exc
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=zone)
    return parsed.astimezone(timezone.utc)


def _authorized_pending_records(queue_dir):
    """Read only future, authorized queue entries for release-spacing checks."""
    records = []
    if not queue_dir.exists():
        return records
    for path in queue_dir.glob("*.json"):
        try:
            item = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            # An invalid neighbor must be fixed before the workflow can use it;
            # it is not silently treated as an approved schedule here.
            continue
        if item.get("status") not in {"requested", "scheduled"}:
            continue
        if item.get("approved") is not True or item.get("final_release_authorized") is not True:
            continue
        if item.get("timezone") != RELEASE_TIMEZONE or not item.get("scheduledFor"):
            continue
        try:
            when = parse_scheduled_for(item["scheduledFor"], item["timezone"])
        except ValueError:
            continue
        records.append((when, path.name, item))
    return records


def validate_release_request(request, *, now=None, queue_dir=QUEUE_DIR):
    """Block unsafe posts before Drive/Zernio is contacted.

    New releases are queue-only: each one needs an explicit final authorization,
    a valid future Asia/Jakarta timestamp, and a declared 3--5 hour batch
    cadence. This specifically prevents a stale ``scheduledFor`` from being
    interpreted by Zernio as an immediate public post.
    """
    if not isinstance(request, dict):
        fail("permintaan rilis harus berupa objek JSON antrean.")
    if request.get("status") != "requested":
        fail("status antrean harus 'requested' untuk rilis baru.")
    if request.get("approved") is not True:
        fail("approved:true dari gerbang pemilik diperlukan sebelum rilis.")
    if request.get("final_release_authorized") is not True:
        fail("final_release_authorized:true diperlukan; persetujuan lama atau draft tidak boleh tayang.")
    note = request.get("authorization_note")
    if not isinstance(note, str) or not note.strip():
        fail("authorization_note yang menjelaskan otorisasi pemilik wajib diisi.")

    episode = request.get("episode")
    if not isinstance(episode, str) or not episode.strip():
        fail("episode wajib berupa teks pada antrean rilis.")
    batch_id = request.get("batch_id")
    if not isinstance(batch_id, str) or not batch_id.strip():
        fail("batch_id wajib diisi agar jarak rilis batch dapat diaudit.")
    cadence_hours = request.get("cadence_hours")
    if (not isinstance(cadence_hours, (int, float)) or isinstance(cadence_hours, bool)
            or not 3 <= cadence_hours <= 5):
        fail("cadence_hours wajib berada antara 3 dan 5 jam.")

    timezone_name = request.get("timezone")
    if timezone_name != RELEASE_TIMEZONE:
        fail(f"timezone harus {RELEASE_TIMEZONE}; UTC atau zona lain tidak diizinkan untuk rilis baru.")
    try:
        candidate = parse_scheduled_for(request.get("scheduledFor"), timezone_name)
    except ValueError as exc:
        fail(str(exc))

    if now is None:
        now = datetime.now(timezone.utc)
    elif now.tzinfo is None:
        now = now.replace(tzinfo=timezone.utc)
    else:
        now = now.astimezone(timezone.utc)
    earliest = now + timedelta(minutes=SCHEDULE_MIN_LEAD_MINUTES)
    if candidate <= earliest:
        fail("scheduledFor harus sekurang-kurangnya "
             f"{SCHEDULE_MIN_LEAD_MINUTES} menit di masa depan; waktu lewat/dekat dapat langsung tayang.")

    # A single batch may be planned one queue file at a time, but every already
    # authorized neighboring slot has to observe the owner-approved cadence.
    # Across different batches, only overlap/too-close collisions are forbidden.
    for other_time, filename, other in _authorized_pending_records(queue_dir):
        if other.get("episode") == episode:
            continue
        # A stale queue file is historical bookkeeping, not a future neighbor.
        if other_time <= now:
            continue
        gap_hours = abs((candidate - other_time).total_seconds()) / 3600
        if other.get("batch_id") == batch_id:
            if gap_hours < 3 or gap_hours > 5:
                fail(f"{filename}: jarak dalam batch {gap_hours:.2f} jam; kebijakan pemilik mewajibkan 3--5 jam.")
        elif gap_hours < 3:
            fail(f"{filename}: rilis batch lain hanya berjarak {gap_hours:.2f} jam; jangan unggah beberapa video berdekatan.")


def lookup(limit=50):
    """Daftar post terbaru dari Zernio tanpa mengubah post apa pun.

    Zernio mengurutkan daftar ini berdasarkan jadwal. Karena itu post dengan
    jadwal lampau dapat berada pada halaman berikutnya walaupun baru dibuat.
    Ikuti ``nextCursor`` agar pemeriksaan read-only tidak salah menyimpulkan
    post tersebut hilang dari halaman pertama.
    """
    key = (os.environ.get("ZERNIO_API_KEY", "").strip()
           or os.environ.get("ZERNIO_KEY", "").strip())
    if not key:
        fail("ZERNIO_API_KEY kosong.")

    try:
        data = api_get(f"/posts?limit={limit}", key)
    except SystemExit:
        try:
            data = api_get(f"/v1/posts?limit={limit}", key)
        except SystemExit as e:
            fail(f"tidak bisa membaca daftar post: {e}")

    # Cursor adalah kontrak pagination yang dikembalikan API. Batas 20 halaman
    # menjaga lookup sebagai inspeksi, bukan ekspor tanpa batas.
    pages = [data]
    seen_cursors = set()
    cursor = (data.get("pagination") or {}).get("nextCursor")
    while cursor and cursor not in seen_cursors and len(pages) < 20:
        seen_cursors.add(cursor)
        encoded = urllib.parse.quote(str(cursor), safe="")
        next_page = api_get(f"/posts?limit={limit}&cursor={encoded}", key)
        pages.append(next_page)
        cursor = (next_page.get("pagination") or {}).get("nextCursor")

    dump = {"fetched_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "raw": data, "posts": []}
    if len(pages) > 1:
        # Pertahankan halaman pertama di `raw` agar snapshot terdahulu tetap
        # mudah dibandingkan; halaman lanjutan dicatat lengkap untuk audit.
        dump["additional_pages"] = pages[1:]

    for page in pages:
        raw = page.get("posts") or page.get("data") or []
        if isinstance(raw, dict):
            raw = raw.get("posts") or []
        for post in raw if isinstance(raw, list) else []:
            if not isinstance(post, dict):
                continue
            yt = next((p for p in post.get("platforms", [])
                       if isinstance(p, dict) and (p.get("platform") or "").lower() == "youtube"), {})
            psd = yt.get("platformSpecificData") or post.get("platformSpecificData") or {}
            dump["posts"].append({
                "id": post.get("_id") or post.get("id"),
                "status": post.get("status"),
                "createdAt": post.get("createdAt") or post.get("publishedAt"),
                "updatedAt": post.get("updatedAt"),
                "scheduled_for": yt.get("scheduledFor") or post.get("scheduledFor"),
                "timezone": post.get("timezone"),
                "title": post.get("title") or psd.get("title"),
                "url": yt.get("platformPostUrl"),
                "platform_status": yt.get("status"),
                "platforms": [{"platform": x.get("platform"), "status": x.get("status"),
                               "scheduled_for": x.get("scheduledFor"),
                               "url": x.get("platformPostUrl")}
                              for x in post.get("platforms", []) if isinstance(x, dict)],
            })
    out = ROOT / "11_CONTENT" / "06_UPLOAD" / "zernio-posts.json"
    out.write_text(json.dumps(dump, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"  {len(dump['posts'])} post terbaca dari {len(pages)} halaman → {out.relative_to(ROOT)}")

    # Platform apa saja yang tersambung ke API key ini. Dipakai untuk menjawab
    # "bisa posting TikTok lewat Zernio?" dengan data, bukan tebakan.
    accs = {}
    for path in ("/accounts", "/profiles"):
        try:
            accs[path] = api_get(path, key)
        except SystemExit:
            pass
    aplats = set()
    for payload in accs.values():
        raw = payload.get("accounts") or payload.get("profiles") or payload.get("data") or []
        if isinstance(raw, dict):
            raw = raw.get("accounts") or raw.get("profiles") or []
        for item in raw if isinstance(raw, list) else []:
            if not isinstance(item, dict):
                continue
            if item.get("platform"):
                aplats.add(str(item["platform"]).lower())
            for child in (item.get("platforms") or item.get("accounts") or []):
                if isinstance(child, dict) and child.get("platform"):
                    aplats.add(str(child["platform"]).lower())
    dump_accts = {"fetched_at": dump["fetched_at"], "platforms": sorted(aplats), "raw": accs}
    ap = ROOT / "11_CONTENT" / "06_UPLOAD" / "zernio-accounts.json"
    ap.write_text(json.dumps(dump_accts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"  platform tersambung: {', '.join(sorted(aplats)) or '(tidak terbaca)'}")
    for item in dump["posts"]:
        plat = ", ".join(f"{p.get('platform')}:{p.get('status')}" for p in item.get("platforms", []))
        print(f"    {item['createdAt']}  {item['status']:10s}  [{plat}]  {item['title']}")
    return dump


def load_meta(ep):
    p = META_DIR / f"{ep}.json"
    if not p.exists():
        fail(f"metadata tidak ada: {p.relative_to(ROOT)}")
    return json.loads(p.read_text(encoding="utf-8"))


# Bukan aturan YouTube, aturan kanal: judul harus bisa dibaca di 40 karakter
# pertama (di feed Shorts selebihnya terpotong), dan tanpa kata yang sudah
# dipakai semua orang sampai tidak berarti apa-apa lagi.
CLICHE = ("misteri", "ternyata", "fakta mengejutkan", "jangan percaya", "auto")
WARNS = []


def style(title):
    w = []
    if not any(ch.isdigit() for ch in title[:40]):
        w.append("angka/tanggal tidak muncul di 40 karakter pertama — di feed Shorts "
                 "sisanya terpotong, jadi detail mustahilnya tidak terbaca")
    low = title.lower()
    for c in CLICHE:
        if c in low:
            w.append(f"judul memuat “{c}” — kata yang sudah dipakai semua kanal, tidak memilih siapa pun")
    if title.isupper():
        w.append("judul huruf besar semua — terbaca seperti iklan, bukan cerita")
    return w


def validate_remotion_provenance(meta):
    """Return hard errors if a publish master lacks Remotion provenance.

    Every newly uploaded video must be visually rendered by Remotion. ffmpeg may
    still post-process a Remotion render (audio, loudness, mux, faststart), but it
    must never be the visual renderer. The committed manifest makes that gate
    reviewable before the upload workflow touches Zernio.
    """
    errs = []
    prov = meta.get("render_provenance")
    if not isinstance(prov, dict):
        return ["render_provenance wajib ada: hanya master yang dirender Remotion boleh diunggah"]
    required = ("engine", "engine_version", "composition", "entrypoint", "renderer", "manifest")
    missing = [key for key in required if not isinstance(prov.get(key), str) or not prov[key].strip()]
    if missing:
        errs.append("render_provenance tidak lengkap: " + ", ".join(missing))
    if prov.get("engine") != "remotion":
        errs.append("engine render wajib 'remotion'; FFmpeg-only atau renderer lain dilarang")
    if prov.get("renderer") != "@remotion/renderer":
        errs.append("renderer wajib '@remotion/renderer'")
    repo_root = ROOT.parent
    entrypoint = prov.get("entrypoint")
    if isinstance(entrypoint, str) and not (repo_root / entrypoint).is_file():
        errs.append(f"entrypoint Remotion tidak ditemukan: {entrypoint}")
    manifest_rel = prov.get("manifest")
    if not isinstance(manifest_rel, str) or not manifest_rel.strip():
        return errs
    manifest_path = (repo_root / manifest_rel).resolve()
    try:
        manifest_path.relative_to(repo_root.resolve())
    except ValueError:
        return errs + ["manifest Remotion harus berada di dalam repository"]
    if not manifest_path.is_file():
        return errs + [f"manifest Remotion tidak ditemukan: {manifest_rel}"]
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        return errs + [f"manifest Remotion tidak valid: {exc}"]
    if manifest.get("engine") != "remotion" or manifest.get("renderer") != "@remotion/renderer":
        errs.append("manifest tidak membuktikan render @remotion/renderer")
    for key in ("episode", "composition", "entrypoint", "master_sha256"):
        if not isinstance(manifest.get(key), str) or not manifest[key].strip():
            errs.append(f"manifest Remotion tidak memiliki {key}")
    if manifest.get("episode") not in (None, meta.get("episode")):
        errs.append("episode di manifest tidak sama dengan metadata")
    if manifest.get("composition") not in (None, prov.get("composition")):
        errs.append("composition di manifest tidak sama dengan metadata")
    if manifest.get("entrypoint") not in (None, prov.get("entrypoint")):
        errs.append("entrypoint di manifest tidak sama dengan metadata")
    if manifest.get("master_sha256") != meta.get("sha256"):
        errs.append("sha256 master di manifest Remotion tidak sama dengan metadata")
    return errs


def validate(meta, media_dir, check_media=True):
    """Yang gagal di sini adalah yang ditolak YouTube atau melanggar gate kanal."""
    errs = validate_remotion_provenance(meta)
    title = meta.get("title", "")
    if not title.strip():
        errs.append("judul kosong")
    if len(title) > 100:
        errs.append(f"judul {len(title)} karakter, batas YouTube 100")
    hook = meta.get("hook", "")
    if not hook.strip():
        errs.append("hook kosong — baris pertama deskripsi")
    # Sejak 16 Nov 2026 pernyataan boleh jadi hook, asal menyebut benda konkret:
    # "Semua label di bajunya dipotong" menghentikan jempol lebih baik daripada
    # pertanyaan generik. Angka dan tanda tanya tetap jalur utama.
    BENTUK = ("label", "pakaian", "buku", "kertas", "koper", "botol", "tubuh", "gigi",
              "kapal", "api", "pintu", "kunci", "jam", "batu", "salju", "gunung", "surat")
    if hook and not (hook.strip().endswith("?")
                     or any(ch.isdigit() for ch in hook)
                     or any(w in hook.lower() for w in BENTUK)):
        errs.append("hook tidak pertanyaan, tidak berangka, dan tidak menyebut benda konkret")
    desc = meta.get("description", "")
    if len(desc) > 5000:
        errs.append(f"deskripsi {len(desc)} karakter, batas 5000")
    if desc and hook and not desc.startswith(hook):
        errs.append("deskripsi tidak dibuka dengan hook yang sama")
    tags = meta.get("tags") or []
    joined = sum(len(t) for t in tags)
    if joined > 500:
        errs.append(f"tag {joined} karakter gabungan, batas 500")
    if any(len(t) > 100 for t in tags):
        errs.append("ada tag > 100 karakter")
    if check_media:
        video = media_dir / meta["video"]
        if not video.exists():
            errs.append(f"file video tidak ada: {video}")
        else:
            size = video.stat().st_size
            if size == 0:
                errs.append("file video 0 byte")
            # Master tinggal di Drive, bukan di Git. Kalau yang terunduh bukan file
            # yang sama dengan yang sudah ditonton dan disetujui, jangan diunggah.
            if meta.get("size_bytes") and size != meta["size_bytes"]:
                errs.append(f"ukuran {meta['video']} {size} byte, metadata bilang "
                            f"{meta['size_bytes']} — file di Drive berubah?")
            elif meta.get("sha256") and hashlib.sha256(video.read_bytes()).hexdigest() != meta["sha256"]:
                errs.append(f"sha256 {meta['video']} tidak cocok dengan metadata")
        thumb = media_dir / meta["thumbnail"]
        if not thumb.exists():
            errs.append(f"file thumbnail tidak ada: {thumb}")
        elif thumb.stat().st_size > THUMB_LIMIT:
            errs.append(f"thumbnail {thumb.stat().st_size / 1024 ** 2:.1f} MB, batas YouTube 2 MB")
    if meta.get("madeForKids") is True:
        errs.append("madeForKids=true mematikan komentar — diskusi akan hilang")

    if title.strip():
        WARNS.extend(style(title))
    if errs:
        for e in errs:
            print(f"::error::{e}" if os.environ.get("GITHUB_ACTIONS") else f"  ✗ {e}")
        raise SystemExit(1)


def build_payload(meta, video_url, thumb_url, visibility=None, schedule=None,
                  tiktok_only=False):
    if not (schedule and schedule.get("scheduledFor")):
        fail("scheduledFor wajib ada; payload publishNow tidak pernah dibuat untuk rilis baru.")
    when = {"scheduledFor": schedule["scheduledFor"],
            "timezone": schedule.get("timezone") or RELEASE_TIMEZONE}

    if tiktok_only:
        tk = os.environ.get("ZERNIO_TIKTOK_ACCOUNT_ID", "").strip()
        caption = (meta.get("tiktok_caption") or meta.get("title") or "")[:2200]
        return {
            **when,
            "content": caption,
            "tags": (meta.get("tags") or [])[:5],
            "mediaItems": [{"type": "video", "url": video_url, "thumbnail": thumb_url}],
            "platforms": [{
                "platform": "tiktok",
                "accountId": tk,
                "platformSpecificData": {
                    "title": caption,
                    "privacyLevel": meta.get("tiktok_privacy", "PUBLIC_TO_EVERYONE"),
                },
            }],
        }
    account = os.environ.get("ZERNIO_YOUTUBE_ACCOUNT_ID", "").strip()
    playlist = os.environ.get("ZERNIO_PLAYLIST_ID", "").strip()
    psd = {
        "title": meta["title"],
        "visibility": visibility or meta.get("visibility", "public"),
        "categoryId": str(meta.get("categoryId", "24")),
        "madeForKids": bool(meta.get("madeForKids", False)),
        "containsSyntheticMedia": bool(meta.get("containsSyntheticMedia", True)),
    }
    if playlist:
        psd["playlistId"] = playlist
    if meta.get("first_comment"):
        psd["firstComment"] = meta["first_comment"]
    # `when` was created above only after a future schedule was supplied.
    # There is deliberately no publishNow fallback in this release path.
    return {
        **when,
        "content": meta["description"],
        "tags": meta.get("tags", []),
        "mediaItems": [{"type": "video", "url": video_url, "thumbnail": thumb_url}],
        "platforms": [{"platform": "youtube", "accountId": account, "platformSpecificData": psd}],
    }


def run(ep, media_dir, send, visibility, check_media=True, request=None, force=False,
        tiktok_only=False):
    WARNS.clear()
    meta = load_meta(ep)
    print(f"\n=== {ep} · {meta['title']} ({len(meta['title'])} karakter) ===")
    if send:
        # Do this before master validation or any network call. `--send` cannot
        # bypass the queue/authorization/timing contract via a direct CLI call.
        validate_release_request(request)
    validate(meta, media_dir, check_media)

    key = (os.environ.get("ZERNIO_API_KEY", "").strip()
           or os.environ.get("ZERNIO_KEY", "").strip())
    visibility = visibility or (request or {}).get("visibility")
    force = force or bool((request or {}).get("force"))
    tiktok_only = tiktok_only or bool((request or {}).get("tiktok_only"))
    ledger = load_ledger()
    print(f"::notice title=MODE-{ep}::send={send} force={force} "
          f"tercatat={'ya' if ep in ledger else 'tidak'}")
    if send and tiktok_only and ledger.get(ep, {}).get("tiktok_post_id") and not force:
        print(f"::warning title=DILEWATI-TIKTOK-{ep}::sudah ada post TikTok "
              f"{ledger[ep].get('tiktok_post_id')} (pakai force untuk mengulang)")
        return {"episode": ep, "skipped": True, "tiktok": True}
    if send and not tiktok_only and ep in ledger and not force:
        print(f"::warning title=DILEWATI-{ep}::{ep} sudah tayang "
              f"{ledger[ep].get('uploaded_at')} · {ledger[ep].get('youtube_url')} "
              f"(pakai \"force\": true untuk mengulang)")
        return {"episode": ep, "skipped": True, **ledger[ep]}

    for w in WARNS:
        print(f"::warning file=11_CONTENT/06_UPLOAD/{ep}.json::{w}"
              if os.environ.get("GITHUB_ACTIONS") else f"  ! {w}")

    if not send:
        payload = build_payload(meta, f"<publicUrl {meta['video']}>",
                                f"<publicUrl {meta['thumbnail']}>", visibility,
                                schedule=(request or {}), tiktok_only=tiktok_only)
        payload["platforms"][0]["accountId"] = (
            (os.environ.get("ZERNIO_TIKTOK_ACCOUNT_ID", "").strip()
             or "<akun TikTok, dicari otomatis dari GET /v1/accounts>") if tiktok_only
            else (os.environ.get("ZERNIO_YOUTUBE_ACCOUNT_ID", "").strip()
                  or "<akun YouTube, dicari otomatis dari GET /v1/accounts>"))
        if not check_media:
            print("  catatan: --text-only — file video/thumbnail TIDAK diperiksa. "
                  "Jalankan tanpa flag ini sebelum --send.")
        print("  dry-run: tidak ada yang dikirim. Payload POST /v1/posts:")
        print("\n".join("    " + l for l in json.dumps(payload, ensure_ascii=False, indent=2).splitlines()))
        return {"episode": ep, "dry_run": True, "payload": payload}

    if not key:
        fail("ZERNIO_API_KEY kosong — tambahkan sebagai secret repo, jangan di file")
    if tiktok_only:
        account = resolve_account(key, None, "tiktok")
        os.environ["ZERNIO_TIKTOK_ACCOUNT_ID"] = account
    else:
        account = resolve_account(key, (request or {}).get("accountId"))
        os.environ["ZERNIO_YOUTUBE_ACCOUNT_ID"] = account

    video_url = upload_media(media_dir / meta["video"], key, "video")
    thumb_url = upload_media(media_dir / meta["thumbnail"], key, "thumbnail")

    schedule = (request or {})
    payload = build_payload(meta, video_url, thumb_url, visibility, schedule=schedule,
                            tiktok_only=tiktok_only)
    idem = idempotency_key(ep, meta, "-tiktok" if tiktok_only else "")
    print(f"  POST /v1/posts · Idempotency-Key: {idem}")
    result = api_post("/posts", payload, key, extra_headers={"Idempotency-Key": idem})

    post = (result or {}).get("post", {})

    if tiktok_only:
        tk = next((p for p in post.get("platforms", []) if p.get("platform") == "tiktok"), {})
        url = tk.get("platformPostUrl")
        out_tk = {
            "episode": ep, "dry_run": False, "tiktok": True,
            "tiktok_post_id": post.get("_id"),
            "status": post.get("status"),
            "tiktok_url": url,
            "idempotency_key": idem,
            "uploaded_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }
        entry = ledger.setdefault(ep, {})
        entry["tiktok_post_id"] = out_tk["tiktok_post_id"]
        entry["tiktok_status"] = out_tk["status"]
        entry["tiktok_uploaded_at"] = out_tk["uploaded_at"]
        if url:
            entry["tiktok_url"] = url
        save_ledger(ledger)
        if not url:
            print(f"::warning title=TIKTOK-TANPA-URL-{ep}::Zernio menjawab "
                  f"{out_tk['status']} tanpa platformPostUrl; cek dashboard.")
        else:
            print(f"  tiktok published: {out_tk['status']} · {url}")
            print(f"::notice title=TIKTOK-URL-{ep}::{url}")
        return out_tk

    yt = next((p for p in post.get("platforms", []) if p.get("platform") == "youtube"), {})
    out = {
        "episode": ep,
        "dry_run": False,
        "title": meta["title"],
        "post_id": post.get("_id"),
        "status": post.get("status"),
        "youtube_url": yt.get("platformPostUrl"),
        "video_url_in_zernio": video_url,
        "idempotency_key": idem,
        "uploaded_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }
    if schedule.get("scheduledFor"):
        out["scheduled_for"] = schedule["scheduledFor"]
        out["timezone"] = schedule.get("timezone") or "Asia/Jakarta"
        print(f"  dijadwalkan: {out['status']} · {out['scheduled_for']} {out['timezone']}")
        print(f"::notice title=JADWAL-{ep}::{out['scheduled_for']} {out['timezone']} "
              f"· post {out['post_id']} · tautan muncul setelah tayang")
        if ep in ledger:
            extra = ledger[ep].setdefault("extra", [])
            extra.append({"post_id": out["post_id"], "status": out["status"],
                          "scheduled_for": out["scheduled_for"],
                          "uploaded_at": out["uploaded_at"]})
        else:
            ledger[ep] = {"post_id": out["post_id"], "status": out["status"],
                          "scheduled_for": out["scheduled_for"], "timezone": out["timezone"],
                          "uploaded_at": out["uploaded_at"], "title": out["title"]}
        save_ledger(ledger)
        return out
    if not out["youtube_url"]:
        fail(f"{ep}: Zernio menjawab {out['status']} tapi tanpa platformPostUrl — "
             f"buka dashboard Zernio sebelum mengulang, jangan mengunggah lagi.")
    print(f"  published: {out['status']} · {out['youtube_url']}")
    print(f"::notice title=YOUTUBE-URL-{ep}::{out['youtube_url']}")
    if ep in ledger:
        extra = ledger[ep].setdefault("extra", [])
        extra.append({"post_id": out["post_id"], "status": out["status"],
                      "youtube_url": out["youtube_url"], "uploaded_at": out["uploaded_at"]})
        save_ledger(ledger)
        print(f"  catatan: {ep} sudah ada di buku besar ({ledger[ep].get('youtube_url')}); "
              f"catatan lama tidak ditimpa. Salinan ini: {out['youtube_url']}")
    else:
        ledger[ep] = {"post_id": out["post_id"], "status": out["status"],
                      "youtube_url": out["youtube_url"], "uploaded_at": out["uploaded_at"],
                      "title": out["title"]}
        save_ledger(ledger)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode", nargs="?", help="EP01, EP02, …")
    ap.add_argument("--all", action="store_true", help="semua metadata di 06_UPLOAD")
    ap.add_argument("--media-dir", default=str(ROOT / "10_FILM" / "remotion" / "output" / "episodes"))
    ap.add_argument("--send", action="store_true", help="benar-benar unggah (tanpa ini = dry-run)")
    ap.add_argument("--visibility", choices=["public", "unlisted", "private"])
    ap.add_argument("--request", help="berkas antrean (11_CONTENT/06_UPLOAD/queue/*.json)")
    ap.add_argument("--validate-request", action="store_true",
                    help="validasi otorisasi, jadwal Asia/Jakarta, dan jarak batch tanpa media/API")
    ap.add_argument("--tiktok-only", action="store_true",
                    help="post ke TikTok saja (Zernio), bukan YouTube")
    ap.add_argument("--force", action="store_true",
                    help="abaikan buku besar: unggah walau episode sudah tayang")
    ap.add_argument("--lookup", action="store_true",
                    help="baca daftar post Zernio (tanpa mengunggah) lalu simpan zernio-posts.json")
    ap.add_argument("--cancel", metavar="POST_ID",
                    help="batalkan post Zernio yang masih terjadwal (bukan menghapus video tayang)")
    ap.add_argument("--check", action="store_true",
                    help="uji ZERNIO_API_KEY + ZERNIO_YOUTUBE_ACCOUNT_ID lewat GET /v1/profiles")
    ap.add_argument("--text-only", action="store_true",
                    help="dry-run hanya untuk teks: lewati pemeriksaan file/hash "
                         "(dipakai saat master belum ada di mesin ini)")
    args = ap.parse_args()

    if args.lookup:
        print("baca daftar post Zernio")
        lookup()
        return 0

    if args.cancel:
        return cancel_post(args.cancel)

    if args.check:
        print("cek kredensial Zernio")
        check_account()
        return 0

    request = None
    if args.request:
        ep_from_request, request = load_request(args.request)
        args.episode = ep_from_request
        print(f"permintaan: {args.request} → {ep_from_request} "
              f"(status {(request.get('status') or '?')})")

    if args.validate_request:
        if not request:
            fail("--validate-request memerlukan --request FILE.json")
        validate_release_request(request)
        print("  gerbang rilis: otorisasi, waktu, dan cadence lolos (belum ada unggahan).")
        return 0

    if args.send and args.all:
        fail("--all --send diblokir: rilis batch harus satu episode terjadwal per antrean/push.")
    if args.send and not request:
        fail("--send memerlukan --request antrean yang lolos gerbang rilis; unggahan langsung diblokir.")
    if args.send:
        try:
            pathlib.Path(args.request).resolve().relative_to(QUEUE_DIR.resolve())
        except ValueError:
            fail("--send hanya menerima request yang tersimpan di 11_CONTENT/06_UPLOAD/queue/.")

    eps = ([p.stem for p in sorted(META_DIR.glob("EP*.json"))]
           if args.all else [args.episode])
    if not eps or not eps[0]:
        fail("sebut episode (EP01) atau --all")

    media_dir = pathlib.Path(args.media_dir)
    LOG_DIR.mkdir(parents=True, exist_ok=True)
    if args.text_only and args.send:
        fail("--text-only hanya untuk dry-run; jangan digabung dengan --send")
    results = [run(ep, media_dir, args.send, args.visibility, not args.text_only,
                   request, args.force, args.tiktok_only)
               for ep in eps]

    stamp = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime())
    log = LOG_DIR / f"{stamp}{'' if args.send else '-dryrun'}.json"
    log.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nlog: {log.relative_to(ROOT)}")

    if os.environ.get("GITHUB_STEP_SUMMARY"):
        lines = ["## Upload YouTube (Zernio)", "",
                 "| episode | status | tautan |", "|---|---|---|"]
        for r in results:
            lines.append(f"| {r['episode']} | {r.get('status') or ('dry-run' if r.get('dry_run') else 'dilewati')} "
                         f"| {r.get('youtube_url') or '—'} |")
        pathlib.Path(os.environ["GITHUB_STEP_SUMMARY"]).write_text("\n".join(lines) + "\n", encoding="utf-8")


if __name__ == "__main__":
    sys.exit(main())
