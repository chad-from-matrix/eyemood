import { useState } from 'react';

export default function ImageGallery({ images, name }) {
    const [main, setMain] = useState(0);
    const [zoomed, setZoomed] = useState(false);

    return (
        <div className="flex flex-col gap-4">
            {/* Main image */}
            <div
                className={`relative overflow-hidden bg-surface aspect-[4/3] cursor-zoom-in ${zoomed ? 'cursor-zoom-out' : ''}`}
                onClick={() => setZoomed((z) => !z)}
            >
                <img
                    src={images[main]}
                    alt={`${name} - view ${main + 1}`}
                    className={`w-full h-full object-cover transition-all duration-500 ${zoomed ? 'scale-125' : 'scale-100'}`}
                />
                {/* Zoom hint */}
                {!zoomed && (
                    <div className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm px-2.5 py-1.5">
                        <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" className="text-muted">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            <line x1="11" y1="8" x2="11" y2="14" />
                            <line x1="8" y1="11" x2="14" y2="11" />
                        </svg>
                        <span className="font-mono text-[9px] tracking-widest text-muted uppercase">Zoom</span>
                    </div>
                )}
            </div>

            {/* Thumbnails */}
            <div className="flex gap-2">
                {images.map((img, i) => (
                    <button
                        key={i}
                        onClick={() => { setMain(i); setZoomed(false); }}
                        className={`relative overflow-hidden flex-1 aspect-square border transition-all duration-300 ${main === i ? 'border-accent' : 'border-white/[0.08] hover:border-white/30'
                            }`}
                        aria-label={`View image ${i + 1}`}
                    >
                        <img
                            src={img}
                            alt={`${name} thumbnail ${i + 1}`}
                            className="w-full h-full object-cover"
                        />
                        {main !== i && (
                            <div className="absolute inset-0 bg-black/30" />
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}
