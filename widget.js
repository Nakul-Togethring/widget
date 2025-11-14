(function() {
    'use strict';

    function initWidget() {
        // Prevent multiple inserts
        if (document.getElementById("kirtilals-widget")) {
            console.log('Widget already exists');
            return;
        }

        console.log('Initializing widget...');

        const widget = document.createElement('div');
        widget.id = 'kirtilals-widget';
        widget.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 20px;
      z-index: 9999;
      width: 320px;
      height: 180px;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 10px rgba(0,0,0,0.3);
      cursor: move;
      background: #fff;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    `;

        // Add video with iOS-specific attributes
        const media = document.createElement('video');

        // Set all attributes for iOS compatibility
        media.setAttribute('autoplay', 'autoplay');
        media.setAttribute('loop', 'loop');
        media.setAttribute('muted', 'muted');
        media.setAttribute('playsinline', 'playsinline');
        media.setAttribute('webkit-playsinline', 'webkit-playsinline');
        media.setAttribute('x5-playsinline', 'x5-playsinline');
        media.setAttribute('x5-video-player-type', 'h5');
        media.setAttribute('x5-video-player-fullscreen', 'false');
        media.setAttribute('preload', 'auto');

        // Also set as properties
        media.autoplay = true;
        media.loop = true;
        media.muted = true;
        media.playsInline = true;
        media.defaultMuted = true; // Important for iOS

        media.src = 'https://android717.github.io/kirtilal/video.mp4';

        media.style.cssText = `
      width: 100%;
      height: 100%;
      object-fit: fill;
      pointer-events: none;
    `;

        // Load the video
        media.load();

        widget.appendChild(media);

        // Controls container
        const controls = document.createElement('div');
        controls.style.cssText = `
      position: absolute;
      top: 8px;
      right: 8px;
      display: flex;
      gap: 8px;
      z-index: 10000;
    `;

        // SVG Icons
        const mutedIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>';

        const unmutedIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>';

        // Mute/Unmute button
        const muteBtn = document.createElement('button');
        muteBtn.innerHTML = mutedIcon;
        muteBtn.style.cssText = `
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: none;
      background: rgba(0,0,0,0.6);
      color: #fff;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    `;

        muteBtn.addEventListener('mouseenter', () => muteBtn.style.background = 'rgba(0,0,0,0.8)');
        muteBtn.addEventListener('mouseleave', () => muteBtn.style.background = 'rgba(0,0,0,0.6)');

        muteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            media.muted = !media.muted;
            muteBtn.innerHTML = media.muted ? mutedIcon : unmutedIcon;
            if (!media.muted) {
                media.play().catch(err => console.log('Play error:', err));
            }
        });

        muteBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            e.stopPropagation();
            media.muted = !media.muted;
            muteBtn.innerHTML = media.muted ? mutedIcon : unmutedIcon;
            if (!media.muted) {
                media.play().catch(err => console.log('Play error:', err));
            }
        });

        // Close button
        const closeBtn = document.createElement('button');
        closeBtn.innerHTML = '✕';
        closeBtn.style.cssText = `
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: none;
      background: rgba(0,0,0,0.6);
      color: #fff;
      font-size: 18px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
      font-weight: bold;
    `;

        closeBtn.addEventListener('mouseenter', () => closeBtn.style.background = 'rgba(255,0,0,0.8)');
        closeBtn.addEventListener('mouseleave', () => closeBtn.style.background = 'rgba(0,0,0,0.6)');

        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            widget.remove();
        });

        closeBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            e.stopPropagation();
            widget.remove();
        });

        controls.appendChild(muteBtn);
        controls.appendChild(closeBtn);
        widget.appendChild(controls);

        // Drag functionality
        let isDragging = false;
        let startX, startY, initialLeft, initialTop;
        let hasMoved = false;

        function getPosition(e) {
            if (e.type.includes('touch')) {
                return {
                    x: e.touches[0].clientX,
                    y: e.touches[0].clientY
                };
            }
            return {
                x: e.clientX,
                y: e.clientY
            };
        }

        function handleStart(e) {
            if (e.target.closest('button')) return;

            const pos = getPosition(e);
            const rect = widget.getBoundingClientRect();

            isDragging = true;
            hasMoved = false;
            startX = pos.x;
            startY = pos.y;
            initialLeft = rect.left;
            initialTop = rect.top;

            widget.style.left = initialLeft + 'px';
            widget.style.top = initialTop + 'px';
            widget.style.bottom = 'auto';
        }

        function handleMove(e) {
            if (!isDragging) return;

            if (e.cancelable) {
                e.preventDefault();
            }

            const pos = getPosition(e);
            const deltaX = pos.x - startX;
            const deltaY = pos.y - startY;

            widget.style.left = (initialLeft + deltaX) + 'px';
            widget.style.top = (initialTop + deltaY) + 'px';

            if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
                hasMoved = true;
            }
        }

        function handleEnd() {
            isDragging = false;
        }

        // Mouse events
        widget.addEventListener('mousedown', handleStart);
        document.addEventListener('mousemove', handleMove);
        document.addEventListener('mouseup', handleEnd);

        // Touch events
        widget.addEventListener('touchstart', handleStart, { passive: true });
        document.addEventListener('touchmove', handleMove, { passive: false });
        document.addEventListener('touchend', handleEnd);

        // Click/tap to open link
        widget.addEventListener('click', () => {
            if (!hasMoved) {
                window.open('https://www.kirtilals.com/diamond-bangles', '_blank');
            }
        });

        // Append to body
        document.body.appendChild(widget);
        console.log('Widget appended to body');

        // Multiple attempts to play video for iOS
        let playAttempts = 0;
        const maxAttempts = 5;

        function attemptPlay() {
            playAttempts++;
            media.play().then(() => {
                console.log('Video playing successfully');
            }).catch(err => {
                console.log('Autoplay attempt', playAttempts, 'failed:', err);
                if (playAttempts < maxAttempts) {
                    setTimeout(attemptPlay, 300);
                }
            });
        }

        // Try to play when metadata is loaded
        media.addEventListener('loadedmetadata', () => {
            console.log('Video metadata loaded');
            attemptPlay();
        });

        // Try to play on canplay event
        media.addEventListener('canplay', () => {
            console.log('Video can play');
            attemptPlay();
        });

        // Try to play immediately
        setTimeout(attemptPlay, 100);

        // Try to play on any user interaction with the page
        let hasInteracted = false;
        function playOnInteraction() {
            if (!hasInteracted) {
                hasInteracted = true;
                console.log('User interacted, attempting play');
                media.play().catch(err => console.log('Play on interaction failed:', err));
            }
        }

        document.addEventListener('touchstart', playOnInteraction, { once: true, passive: true });
        document.addEventListener('click', playOnInteraction, { once: true });
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initWidget);
    } else {
        initWidget();
    }
})();