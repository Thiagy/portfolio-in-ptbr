import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Cada guia é guardado em três partes. O navegador recebe um único MP4.
function buildGuide(project, duration, checksum) {
  const guide = Buffer.concat(['00', '01', '02'].map(n =>
    readFileSync(`media/${project}/guia.mp4.part${n}`)
  ));
  if (createHash('sha256').update(guide).digest('hex') !== checksum) {
    throw new Error(`O vídeo de ${project} está incompleto ou foi alterado.`);
  }
  writeFileSync(`dist/videos/${project}-guia-${duration}.mp4`, guide);
}

mkdirSync('dist', { recursive: true });
for (const item of ['index.html', 'style.css', 'favicon.ico', 'curriculo', 'fonts', 'imgs', 'src', 'tests', 'videos']) {
  cpSync(item, `dist/${item}`, { recursive: true });
}
buildGuide('eixo-industrial', '22m50s', 'c92284a3f587feeb61d10720f086c3b60f159199799af09104db67cd23c0ceb4');
buildGuide('ia-b2b', '13m55s', '895c64931d7e4d92c5b6132944ce07d7bafc1e4de3c885c2fc7d137775526b65');
