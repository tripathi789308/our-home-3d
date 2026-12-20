# Build: bundle the React + three.js app into dist/app.js (for the hosted page) and a single self-contained
# dist-standalone/index.html that opens by double-click.
import subprocess, sys, os, re, pathlib, shutil
APP = pathlib.Path(__file__).resolve().parent; NM = os.environ.get('NM', str(APP / 'node_modules'))
minify = '--dev' not in sys.argv
args = [f'{NM}/.bin/esbuild', str(APP/'src/main.jsx'), '--bundle', '--format=iife', '--jsx=automatic', '--target=es2020',
        '--define:process.env.NODE_ENV="production"', '--legal-comments=none', '--log-level=warning']
if minify: args.append('--minify')
r = subprocess.run(args, capture_output=True, text=True, env={**os.environ, 'NODE_PATH': NM}, cwd=str(APP))
if r.returncode: sys.exit(r.stderr)
if r.stderr.strip(): print(r.stderr[:2000])
js = r.stdout
(APP/'dist').mkdir(exist_ok=True); (APP/'dist-standalone').mkdir(exist_ok=True)
(APP/'dist/app.js').write_text(js)
html = (APP/'index.html').read_text()
(APP/'dist/index.html').write_text(html)
inline = html.replace('<script src="app.js"></script>', '<script>\n' + js.replace('</script', '<\\/script') + '\n</script>')
(APP/'dist-standalone/index.html').write_text(inline)
print('app.js', round(len(js)/1024), 'KB; standalone', round(len(inline)/1024), 'KB')
