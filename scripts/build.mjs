import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Reúne as partes do vídeo original sem recodificar o áudio ou a imagem.
function buildVideo(project, filename, partCount, checksum) {
  const output = `dist/videos/${filename}.mp4`;
  const hash = createHash('sha256');
  for (let i = 0; i < partCount; i++) {
    const suffix = String(i).padStart(2, '0');
    const part = readFileSync(`media/${project}/guia.mp4.part${suffix}`);
    hash.update(part);
    writeFileSync(output, part, { flag: i === 0 ? 'w' : 'a' });
  }
  if (hash.digest('hex') !== checksum) {
    throw new Error(`O vídeo de ${project} está incompleto ou foi alterado.`);
  }
}

mkdirSync('dist', { recursive: true });
for (const item of ['index.html', 'style.css', 'favicon.ico', 'curriculo', 'fonts', 'imgs', 'src', 'tests', 'videos']) {
  cpSync(item, `dist/${item}`, { recursive: true });
}
// Monta o currículo em PDF a partir do texto guardado no repositório.
const curriculo = Buffer.from(readFileSync('media/curriculo/thiago-curriculo.pdf.b64', 'utf8').replace(/\s/g, ''), 'base64');
if (createHash('sha256').update(curriculo).digest('hex') !== '8da7b8f7b23b4bd5de21623a82079a0787d57be23ab71ec4b1a1bd13a4266f1e') {
  throw new Error('O currículo está incompleto ou foi alterado.');
}
writeFileSync('dist/curriculo/thiago-curriculo.pdf', curriculo);
buildVideo('orla', 'orla-tour-9m55s', 21, 'b84a67b3c133b925c7e64bdcf432d0564797bebf2ddae29a39e1b3c568fb7390');
buildVideo('barbearia', 'barbearia-tour-9m55s', 20, '6b10666f6ae2ca6c2664bca3941abbb066e9957bf423151fa362ca7991baa0d4');
buildVideo('salao', 'salao-tour-9m55s', 19, 'd6fde9ec6ed576e366eacd2356cd79c993d520ea7adfdebd8d50c951e9d43117');
buildVideo('esmalteria', 'esmalteria-tour-9m55s', 22, 'a56b1b2a6d0acb9c3012d3253dbaa0616ac214fdc35b05a77f5bff1d3aa14f9c');
buildVideo('academia', 'academia-tour-9m55s', 17, '2d5726af0ad27db1444dd56f308727c834cfc1dbe9d1d54d9dc485a7f677bd79');
buildVideo('tatuagem', 'tatuagem-tour-9m55s', 19, '3284cf62d038cc698677bd5afa4660fb1c11ca77e332d2cfd623e0bb117ac832');
buildVideo('olhar', 'olhar-tour-9m55s', 19, '15f3c6ad31a3fc4a88f233cc2c9e3e88935feaa5de104b683cda07d31677f960');
buildVideo('invibe', 'invibe-tour-10m07s', 20, '9bcf35e272da6c5d9c6c0473d4504034c97651fbdce8cc2d8b4a469dea4b0fe7');
buildVideo('zyvo', 'zyvo-tour', 19, 'eddd72a45eeb2fe29bd7aed9f144af84276b899d46151da3f519dbf763497053');
buildVideo('campuslink', 'campuslink-tour-10m27s', 15, 'de799d1ab67e428fe7b97b49045e19ed9f348f920ddf7e368cb68a07983d9faf');
buildVideo('ia-b2b', 'ia-b2b-guia-13m55s', 23, '80aeb04952312838c25f7133b2be77e4423fab91b5568c77eb98007a788be58c');
buildVideo('eixo-industrial', 'eixo-industrial-guia-22m50s', 39, 'afad9cbbf35b027b75f3df81ea9d7a1a8dc27283943b583b720727deefe8e05d');
