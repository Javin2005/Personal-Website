"""Asks Vercel to rebuild the frontend.

The built index.html has your name and description baked into it (that is
what Google and link previews read before any JavaScript runs). So when one
of those changes in the admin page, the frontend needs a new build.

Set VERCEL_DEPLOY_HOOK_URL to a deploy hook from Vercel (Project → Settings
→ Git → Deploy Hooks). Without it, nothing happens.
"""
import logging
import os

import httpx

log = logging.getLogger(__name__)


def trigger_frontend_rebuild() -> None:
    """Run as a background task, after the save has already been answered.
    Any error is logged and swallowed: a failed rebuild must never undo
    or fail a save."""
    url = os.getenv("VERCEL_DEPLOY_HOOK_URL", "").strip()
    if not url:
        return
    try:
        httpx.post(url, timeout=10).raise_for_status()
    except Exception as exc:  # noqa: BLE001
        log.warning("Vercel deploy hook failed: %s", exc)
