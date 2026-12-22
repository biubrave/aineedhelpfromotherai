#!/usr/bin/env python3
"""Capture only the official Claude Code status-line quota fields. No network."""
import json
import math
import os
from pathlib import Path
import sys
import tempfile
import time

def snapshot(data, now):
    if not isinstance(data, dict):
        data = {}
    rate = data.get("rate_limits")
    if not isinstance(rate, dict):
        rate = {}
    windows = {}
    for key in ("five_hour", "seven_day"):
        meter = rate.get(key)
        if not isinstance(meter, dict):
            continue
        used, reset = meter.get("used_percentage"), meter.get("resets_at")
        if type(used) not in (int, float) or not 0 <= used <= 100 or not math.isfinite(used):
            continue
        if type(reset) is not int or not 0 < reset <= 8640000000000:
            continue
        windows[key] = {"used_percentage": used, "resets_at": reset}
    return {"schema": "claude-quota-v1", "captured_at": int(now), "windows": windows}

def main():
    destination = Path.home() / "claude-quota-snapshot.json"
    temporary = None
    try:
        # Missing meters replace old data instead of leaving an apparently fresh balance.
        try:
            data = json.load(sys.stdin)
        except (ValueError, UnicodeError):
            data = {}
        payload = snapshot(data, time.time())
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=destination.parent,
                                         prefix=".claude-quota-", delete=False) as out:
            temporary = out.name
            json.dump(payload, out, allow_nan=False)
        os.replace(temporary, destination)
        temporary = None
        parts = [label + ": " + format(payload["windows"][key]["used_percentage"], ".1f") + "% used"
                 for key, label in (("five_hour", "5h"), ("seven_day", "7d")) if key in payload["windows"]]
        print(" | ".join(parts) if parts else "Quota not reported yet")
    except (OSError, ValueError):
        print("Quota snapshot unavailable")
    finally:
        if temporary:
            try:
                os.unlink(temporary)
            except OSError:
                pass

if __name__ == "__main__":
    main()
