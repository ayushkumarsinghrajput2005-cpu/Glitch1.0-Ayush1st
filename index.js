// static/script.js
document.addEventListener('DOMContentLoaded', () => {
    // --- Element References ---
    const noteInput = document.getElementById('noteInput');
    const addNoteBtn = document.getElementById('addNoteBtn');
    const linkedNotesContainer = document.getElementById('linkedNotesContainer');
    
    const processBtn = document.getElementById('processBtn');
    const youtubeUrlInput = document.getElementById('youtubeUrl');
    const transcriptContainer = document.getElementById('transcript-container');
    const highlightsList = document.getElementById('highlights-list');
    const loader = document.getElementById('loader');
    const resultsContainer = document.getElementById('results-container');
    
    // --- YouTube Player API ---
    let player;
    
    // --- CHANGE 2: The initial video ID is now for the Dr. Binocs video. ---
    const initialVideoId = 'g34-4-28-gU'; 

    window.onYouTubeIframeAPIReady = function() {
        player = new YT.Player('player', {
            height: '390',
            width: '640',
            videoId: initialVideoId,
            playerVars: {
                'playsinline': 1
            }
        });
    }

    // --- Core Functions ---
    function formatTime(totalSeconds) {
        totalSeconds = Math.floor(totalSeconds);
        const hours = Math.floor(totalSeconds / 3600).toString().padStart(2, '0');
        const minutes = Math.floor((totalSeconds % 3600) / 60).toString().padStart(2, '0');
        const seconds = (totalSeconds % 60).toString().padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    }
    
    // --- Event Listeners ---

    // === ADD NOTE WITH TIMESTAMP ===
    addNoteBtn.addEventListener('click', () => {
        const noteText = noteInput.value.trim();
        if (noteText === '') {
            alert('Please write a note first.');
            return;
        }

        const currentTime = player.getCurrentTime(); 
        
        const noteElement = document.createElement('div');
        noteElement.className = 'linked-note-item';
        
        const textElement = document.createElement('span');
        textElement.className = 'note-text';
        textElement.textContent = noteText;
        
        const timestampElement = document.createElement('span');
        timestampElement.className = 'note-timestamp';
        timestampElement.textContent = formatTime(currentTime);
        
        timestampElement.addEventListener('click', () => {
            player.seekTo(currentTime, true);
            player.playVideo();
        });
        
        noteElement.appendChild(textElement);
        noteElement.appendChild(timestampElement);
        linkedNotesContainer.appendChild(noteElement);
        
        noteInput.value = '';
    });

    // === AI PROCESSING ===
    processBtn.addEventListener('click', async () => {
        const video_url = youtubeUrlInput.value.trim();
        if (!video_url) {
            alert('Please enter a YouTube URL.');
            return;
        }

        processBtn.disabled = true;
        processBtn.textContent = 'Processing...';
        loader.style.display = 'block';
        resultsContainer.style.display = 'none';

        try {
            const response = await fetch('/process_video', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ video_url })
            });
            if (!response.ok) throw new Error((await response.json()).error);
            const data = await response.json();

            transcriptContainer.innerHTML = '';
            if (data.words && data.words.length > 0) {
                data.words.forEach(word => {
                    const span = document.createElement('span');
                    span.textContent = word.text + ' ';
                    span.className = 'transcript-word';
                    const startTimeInSeconds = word.start / 1000;
                    span.addEventListener('click', () => {
                        player.seekTo(startTimeInSeconds, true);
                        player.playVideo();
                    });
                    transcriptContainer.appendChild(span);
                });
            }

            highlightsList.innerHTML = '';
            if (data.highlights && data.highlights.length > 0) {
                data.highlights.forEach(text => {
                    const li = document.createElement('li');
                    li.textContent = text;
                    highlightsList.appendChild(li);
                });
            }
        } catch (error) {
            alert('An error occurred: ' + error.message);
        } finally {
            processBtn.disabled = false;
            processBtn.textContent = 'Generate Transcript & Summary';
            loader.style.display = 'none';
            resultsContainer.style.display = 'block';
        }
    });
});
