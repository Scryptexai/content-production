#!/usr/bin/env python3
"""Offline guard tests for the queue-only Zernio release policy.

No test calls Drive or Zernio. They exercise the release gate that runs before
any media download/upload and use a fixed clock so a stale schedule cannot pass
only because the wall clock changed.
"""

from contextlib import redirect_stdout
from datetime import datetime, timezone
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest


SCRIPT = Path(__file__).with_name("upload_zernio.py")
SPEC = importlib.util.spec_from_file_location("upload_zernio", SCRIPT)
UPLOAD = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(UPLOAD)

NOW = datetime(2027, 1, 1, 0, 0, tzinfo=timezone.utc)


def request(**overrides):
    """A valid B05 release at 11.00 WIB (04.00 UTC), four hours after NOW."""
    result = {
        "episode": "B05-S01",
        "status": "requested",
        "approved": True,
        "final_release_authorized": True,
        "authorization_note": "Owner gave final authorization after QC and Drive verification.",
        "batch_id": "B05",
        "cadence_hours": 4,
        "scheduledFor": "2027-01-01T11:00:00",
        "timezone": "Asia/Jakarta",
    }
    result.update(overrides)
    return result


class ReleaseScheduleGateTests(unittest.TestCase):
    def assert_blocked(self, payload, queue_dir):
        with self.assertRaises(SystemExit), redirect_stdout(io.StringIO()):
            UPLOAD.validate_release_request(payload, now=NOW, queue_dir=queue_dir)

    def write_neighbor(self, queue_dir, payload):
        (queue_dir / f"{payload['episode']}.json").write_text(
            json.dumps(payload), encoding="utf-8"
        )

    def test_accepts_authorized_future_asia_jakarta_schedule(self):
        with tempfile.TemporaryDirectory() as tmp:
            UPLOAD.validate_release_request(request(), now=NOW, queue_dir=Path(tmp))

    def test_rejects_missing_final_authorization(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assert_blocked(request(final_release_authorized=False), Path(tmp))

    def test_rejects_elapsed_or_too_close_slot(self):
        with tempfile.TemporaryDirectory() as tmp:
            # 08.00 WIB is exactly one hour after NOW and is below the 90-min lead.
            self.assert_blocked(request(scheduledFor="2027-01-01T08:00:00"), Path(tmp))

    def test_rejects_non_jakarta_timezone(self):
        with tempfile.TemporaryDirectory() as tmp:
            self.assert_blocked(
                request(scheduledFor="2027-01-01T04:00:00Z", timezone="UTC"), Path(tmp)
            )

    def test_rejects_same_batch_gap_below_three_hours(self):
        with tempfile.TemporaryDirectory() as tmp:
            queue_dir = Path(tmp)
            self.write_neighbor(
                queue_dir,
                request(episode="B05-S02", scheduledFor="2027-01-01T09:00:00"),
            )
            self.assert_blocked(request(), queue_dir)

    def test_accepts_same_batch_gap_of_three_hours(self):
        with tempfile.TemporaryDirectory() as tmp:
            queue_dir = Path(tmp)
            self.write_neighbor(
                queue_dir,
                request(episode="B05-S02", scheduledFor="2027-01-01T08:00:00"),
            )
            UPLOAD.validate_release_request(request(), now=NOW, queue_dir=queue_dir)

    def test_payload_never_falls_back_to_publish_now(self):
        meta = {
            "title": "Contoh",
            "description": "Contoh",
            "tags": [],
        }
        payload = UPLOAD.build_payload(
            meta, "https://example.invalid/video.mp4", "https://example.invalid/cover.jpg",
            schedule=request(),
        )
        self.assertNotIn("publishNow", payload)
        self.assertEqual(payload["timezone"], "Asia/Jakarta")
        with self.assertRaises(SystemExit), redirect_stdout(io.StringIO()):
            UPLOAD.build_payload(meta, "video", "cover")


if __name__ == "__main__":
    unittest.main(verbosity=2)
