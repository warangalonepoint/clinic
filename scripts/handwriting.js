export function setupHandwritingPad(canvasId, inputId) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext('2d');
    let isDrawing = false;
    let strokes = [];
    let currentStroke = [];

    canvas.addEventListener('mousedown', (e) => {
        isDrawing = true;
        ctx.beginPath();
        ctx.moveTo(e.offsetX, e.offsetY);
        currentStroke = [{ x: e.offsetX, y: e.offsetY }];
    });

    canvas.addEventListener('mousemove', (e) => {
        if (!isDrawing) return;
        ctx.lineTo(e.offsetX, e.offsetY);
        ctx.stroke();
        currentStroke.push({ x: e.offsetX, y: e.offsetY });
    });

    canvas.addEventListener('mouseup', () => {
        isDrawing = false;
        strokes.push(currentStroke);
    });

    canvas.addEventListener('mouseout', () => {
        isDrawing = false;
    });

    // Save strokes function
    return {
        saveStrokes: () => JSON.stringify(strokes),
        clear: () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            strokes = [];
        }
    };
}