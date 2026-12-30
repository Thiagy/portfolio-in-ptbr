import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Reúne as partes do vídeo original sem recodificar o áudio ou a imagem.
function buildVideo(project, filename, partCount, checksum) {
  const video = Buffer.concat(Array.from({ length: partCount }, (_, i) =>
    readFileSync(`media/${project}/guia.mp4.part${String(i).padStart(2, '0')}`)
  ));
  if (createHash('sha256').update(video).digest('hex') !== checksum) {
    throw new Error(`O vídeo de ${project} está incompleto ou foi alterado.`);
  }
  writeFileSync(`dist/videos/${filename}.mp4`, video);
}

mkdirSync('dist', { recursive: true });
for (const item of ['index.html', 'style.css', 'favicon.ico', 'curriculo', 'fonts', 'imgs', 'src', 'tests', 'videos']) {
  cpSync(item, `dist/${item}`, { recursive: true });
}
buildVideo('eixo-industrial', 'eixo-industrial-guia-22m50s', 3, 'c92284a3f587feeb61d10720f086c3b60f159199799af09104db67cd23c0ceb4');
buildVideo('ia-b2b', 'ia-b2b-guia-13m55s', 3, '895c64931d7e4d92c5b6132944ce07d7bafc1e4de3c885c2fc7d137775526b65');
buildVideo('orla', 'orla-tour-9m55s', 21, '8d79aeeb69d4b0de443b5c37f42abda7dc6e9e07b0eac1635c96a2208a38403b');
