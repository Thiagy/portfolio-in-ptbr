// Linhas de contorno desenhadas uma vez por tamanho, sem animação contínua.
const contours = document.getElementById('portrait-contours');
const ink = contours.getContext('2d');

function drawContours() {
    const { width, height } = contours.getBoundingClientRect();
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    contours.width = Math.round(width * scale);
    contours.height = Math.round(height * scale);
    ink.setTransform(scale, 0, 0, scale, 0, 0);
    const span = Math.min(width, height);
    ink.lineWidth = Math.max(0.65, span / 660);
    for (let line = 0; line < 60; line++) {
        const t = line / 59;
        const radius = span * (0.245 + t * 0.59);
        ink.beginPath();
        for (let point = 0; point <= 240; point++) {
            const angle = point / 240 * Math.PI * 2;
            const bend = 1 + 0.155 * Math.sin(3 * angle + t * 1.9)
                + 0.085 * Math.cos(2 * angle - t * 1.7);
            const x = width * (0.49 + 0.055 * t) + radius * bend * Math.cos(angle);
            const y = height * (0.52 - 0.06 * t) + radius * bend * Math.sin(angle) * 0.81;
            if (point === 0) ink.moveTo(x, y);
            else ink.lineTo(x, y);
        }
        ink.closePath();
        ink.strokeStyle = 'rgba(146, 221, 182,' + (0.61 - 0.45 * t) + ')';
        ink.stroke();
    }
}
if (ink) new ResizeObserver(drawContours).observe(contours);
