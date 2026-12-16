#!/usr/bin/env python3
"""Generate Tyetron's website widget snippet using a public, approved agent key."""
import argparse
import html
import re
from urllib.parse import urlsplit


def validate_origin(value):
    if any(c.isspace() or ord(c) < 32 for c in value):
        raise ValueError("Origin must not contain whitespace.")
    try:
        url = urlsplit(value)
        port = url.port
        host = url.hostname
    except ValueError as exc:
        raise ValueError("Invalid origin.") from exc
    local = host in ("localhost", "127.0.0.1", "::1")
    if not host or url.username is not None or url.password is not None:
        raise ValueError("Use an origin without credentials.")
    if url.scheme != "https" and not (local and url.scheme == "http"):
        raise ValueError("Use HTTPS, or HTTP for localhost development.")
    if url.path not in ("", "/") or url.query or url.fragment:
        raise ValueError("Use only the origin, without a path, query or fragment.")
    return value.rstrip("/")


def make_snippet(key, origin):
    if not re.fullmatch(r"[A-Za-z0-9_-]{16,40}", key):
        raise ValueError("Use the public agent key shown in the approved widget snippet.")
    origin = validate_origin(origin)
    return ('<script src="' + html.escape(origin, quote=True) +
            '/widget.js" data-qyron-agent="' + html.escape(key, quote=True) +
            '" async></script>')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--agent-key", required=True, help="Public key from your approved Tyetron agent")
    parser.add_argument("--origin", default="https://app.tyetron.co.uk", help="Tyetron platform origin")
    args = parser.parse_args()
    try:
        print(make_snippet(args.agent_key, args.origin))
    except ValueError as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
