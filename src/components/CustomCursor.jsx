import { useEffect } from 'react';

export default function CustomCursor() {
    useEffect(() => {
        const dot = document.getElementById('cursor-dot');
        const ring = document.getElementById('cursor-ring');
        if (!dot || !ring) return;

        let mouseX = 0, mouseY = 0;
        let ringX = 0, ringY = 0;
        let animId;

        const onMouseMove = (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            dot.style.left = mouseX + 'px';
            dot.style.top = mouseY + 'px';
        };

        const animate = () => {
            ringX += (mouseX - ringX) * 0.12;
            ringY += (mouseY - ringY) * 0.12;
            ring.style.left = ringX + 'px';
            ring.style.top = ringY + 'px';
            animId = requestAnimationFrame(animate);
        };

        const onMouseEnterHoverable = () => document.body.classList.add('cursor-hover');
        const onMouseLeaveHoverable = () => document.body.classList.remove('cursor-hover');

        const addHoverListeners = () => {
            document.querySelectorAll('a, button, [data-cursor-hover]').forEach((el) => {
                el.addEventListener('mouseenter', onMouseEnterHoverable);
                el.addEventListener('mouseleave', onMouseLeaveHoverable);
            });
        };

        window.addEventListener('mousemove', onMouseMove);
        animId = requestAnimationFrame(animate);

        // Use a MutationObserver to handle dynamic elements
        const observer = new MutationObserver(addHoverListeners);
        observer.observe(document.body, { childList: true, subtree: true });
        addHoverListeners();

        return () => {
            window.removeEventListener('mousemove', onMouseMove);
            cancelAnimationFrame(animId);
            observer.disconnect();
        };
    }, []);

    return null;
}
