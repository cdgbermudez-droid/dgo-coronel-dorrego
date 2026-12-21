set -e; cd "$(dirname "$0")"
npx esbuild motor.js --bundle --minify --format=iife --global-name=TRES --charset=utf8 --outfile=motor.out.js --log-level=error
npx esbuild src/main.js --bundle --format=esm --charset=utf8 --outfile=out.js --log-level=warning
python3 - <<'P'
s=open('plantilla.html').read();f=lambda p:open(p).read().replace('</script','<\\/script')
s=s.replace('/*FUENTES*/',open('fuentes.css').read()).replace('<!--REGLAS-->',open('reglas.html').read().replace('class="t"','')).replace('/*MOTOR*/',f('motor.out.js')+';window.TRES=TRES;').replace('/*JS*/',f('out.js'))
open("../index.html",'w').write(s);print(len(s))
P
