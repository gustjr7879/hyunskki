"""Embed the built revision in the Pages artifact, without committing state files."""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import re


def write_state(sha, output):
    if not re.fullmatch(r'[a-fA-F0-9]{40}|[a-fA-F0-9]{64}', sha):
        raise ValueError('A full Git revision is required')
    output = Path(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps({'commit': sha.lower(), 'built_at': datetime.now(timezone.utc).isoformat()}) + '\n', encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--sha', required=True)
    parser.add_argument('--output', default='assets/deployment.json')
    args = parser.parse_args()
    write_state(args.sha, args.output)
