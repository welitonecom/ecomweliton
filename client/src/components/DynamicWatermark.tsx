import { useEffect, useRef } from 'react';

interface DynamicWatermarkProps {
    text?: string;
    opacity?: number;
    fontSize?: number;
}

export function DynamicWatermark({
    text = 'PROTECTED',
    opacity = 0.03,
    fontSize = 40,
}: DynamicWatermarkProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const drawWatermark = (x: number, y: number) => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.font = `bold ${fontSize}px Arial`;
            ctx.fillStyle = '#ff0000';
            ctx.globalAlpha = opacity;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            const spacing = 200;
            const rows = Math.ceil(canvas.height / spacing) + 2;
            const cols = Math.ceil(canvas.width / spacing) + 2;

            const timestamp = new Date().toISOString();
            const userAgent = navigator.userAgent.substring(0, 20);

            for (let i = 0; i < rows; i++) {
                for (let j = 0; j < cols; j++) {
                    const posX = j * spacing + (x % spacing);
                    const posY = i * spacing + (y % spacing);

                    ctx.save();
                    ctx.translate(posX, posY);
                    ctx.rotate(-45 * Math.PI / 180);
                    ctx.fillText(text, 0, 0);
                    ctx.font = `${fontSize * 0.3}px Arial`;
                    ctx.fillText(timestamp.split('T')[0], 0, fontSize * 0.4);
                    ctx.fillText(userAgent, 0, fontSize * 0.7);
                    ctx.restore();
                }
            }
        };

        let mouseX = canvas.width / 2;
        let mouseY = canvas.height / 2;

        const handleMouseMove = (e: MouseEvent) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            drawWatermark(mouseX, mouseY);
        };

        drawWatermark(mouseX, mouseY);
        document.addEventListener('mousemove', handleMouseMove);

        const interval = setInterval(() => {
            drawWatermark(mouseX, mouseY);
        }, 1000);

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            document.removeEventListener('mousemove', handleMouseMove);
            clearInterval(interval);
        };
    }, [text, opacity, fontSize]);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 999998,
            }}
        />
    );
}
