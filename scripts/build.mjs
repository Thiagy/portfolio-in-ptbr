import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// As três partes são guardadas no repositório. O navegador recebe um único MP4.
const guia = Buffer.concat(['00', '01', '02'].map(n =>
  readFileSync(`media/eixo-industrial/guia.mp4.part${n}`)
));
if (createHash('sha256').update(guia).digest('hex') !==
    'c92284a3f587feeb61d10720f086c3b60f159199799af09104db67cd23c0ceb4') {
  throw new Error('O vídeo do Eixo Industrial está incompleto ou foi alterado.');
}

mkdirSync('dist', { recursive: true });
for (const item of ['index.html', 'style.css', 'curriculo', 'fonts', 'imgs', 'src', 'tests', 'videos']) {
  cpSync(item, `dist/${item}`, { recursive: true });
}
writeFileSync('dist/videos/eixo-industrial-guia-22m50s.mp4', guia);
