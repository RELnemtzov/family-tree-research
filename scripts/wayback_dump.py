#!/usr/bin/env python3
"""Recover a dead family website from the Internet Archive's Wayback Machine.

Many relatives published their research on personal sites that have since expired. The Wayback
Machine often still has the pages and the uploaded files (PDFs, scans, photos). This lists every
archived URL under a domain and downloads the latest good copy of each.

usage:
  python3 wayback_dump.py example.com outdir --list            # just list what is archived
  python3 wayback_dump.py example.com outdir                   # download everything
  python3 wayback_dump.py example.com outdir --only pdf,jpg,png,doc   # only some file types
  python3 wayback_dump.py example.com/family/ outdir --prefix  # one folder of a site, not the whole domain

Writes outdir/index.csv (timestamp, original URL, type, saved file); re-running resumes where it stopped.
Run --list first: a big site can have thousands of URLs. Be gentle: one request per second.
"""
import argparse, csv, json, re, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path

CDX = 'https://web.archive.org/cdx/search/cdx'
UA = 'family-tree-research/1.0 (personal genealogy; wayback recovery)'


def get(url, tries=5):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=90) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (404, 403): raise
            time.sleep(5 * (i + 1))
        except Exception:
            time.sleep(5 * (i + 1))
    raise RuntimeError('gave up on ' + url)


def listing(target, prefix):
    q = {'url': target, 'output': 'json', 'fl': 'timestamp,original,mimetype,statuscode', 'filter': 'statuscode:200',
         'collapse': 'digest', 'matchType': 'prefix' if prefix else 'domain'}
    rows = json.loads(get(CDX + '?' + urllib.parse.urlencode(q)) or b'[]')
    latest = {}
    for ts, orig, mime, _ in rows[1:]:
        key = re.sub(r'^https?://(www\.)?', '', orig).split('#')[0]
        if key not in latest or ts > latest[key][0]:
            latest[key] = (ts, orig, mime)
    return sorted(latest.values(), key=lambda r: r[1])


def local_name(orig, mime):
    p = urllib.parse.urlsplit(orig)
    path = p.path.strip('/') or 'index'
    if p.query: path += '_' + re.sub(r'[^\w.-]+', '_', p.query)[:60]
    name = re.sub(r'[^\w.\-]+', '_', p.netloc.split(':')[0] + '_' + path.replace('/', '_'))[:180]
    if '.' not in name.rsplit('_', 1)[-1] and 'html' in mime: name += '.html'
    return name


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('target'); ap.add_argument('outdir')
    ap.add_argument('--prefix', action='store_true', help='treat target as a URL prefix instead of a whole domain')
    ap.add_argument('--only', help='comma-separated file extensions or mime words, e.g. pdf,jpg,png')
    ap.add_argument('--list', action='store_true'); ap.add_argument('--delay', type=float, default=1.0)
    a = ap.parse_args()
    rows = listing(a.target, a.prefix)
    if a.only:
        want = [w.strip().lower() for w in a.only.split(',')]
        rows = [r for r in rows if any(r[1].lower().split('?')[0].endswith('.' + w) or w in r[2].lower() for w in want)]
    print('%d archived URLs' % len(rows))
    if a.list:
        for ts, orig, mime in rows: print(ts, mime, orig)
        return
    out = Path(a.outdir); out.mkdir(parents=True, exist_ok=True)
    idx_path = out / 'index.csv'
    done, taken = set(), set()
    if idx_path.exists():
        prev = list(csv.DictReader(open(idx_path, encoding='utf-8')))
        done = {r['original'] for r in prev if r['saved_as']}
        taken = {r['saved_as'].lower() for r in prev if r['saved_as']}
    with open(idx_path, 'a', newline='', encoding='utf-8') as fh:
        w = csv.writer(fh)
        if not done: w.writerow(['timestamp', 'original', 'mimetype', 'saved_as'])
        for n, (ts, orig, mime) in enumerate(rows, 1):
            if orig in done: continue
            name = local_name(orig, mime)
            while name.lower() in taken:  # case-insensitive disks would overwrite TheFile.pdf with thefile.pdf
                stem, dot, ext = name.rpartition('.')
                name = (stem + '_2.' + ext) if dot else name + '_2'
            taken.add(name.lower())
            try:
                data = get('https://web.archive.org/web/%sid_/%s' % (ts, orig))
                (out / name).write_bytes(data)
                w.writerow([ts, orig, mime, name]); print('%d/%d %s' % (n, len(rows), name))
            except Exception as e:
                w.writerow([ts, orig, mime, '']); print('%d/%d FAILED %s (%s)' % (n, len(rows), orig, e), file=sys.stderr)
            fh.flush(); time.sleep(a.delay)


if __name__ == '__main__':
    main()
