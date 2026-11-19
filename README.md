# Clipstudio

A small browser-based AI clipper. Paste a public YouTube link and Clipstudio downloads the video, transcribes its audio with OpenAI Whisper, asks GPT-4o mini to select one self-contained highlight, and renders a downloadable MP4 using FFmpeg.

## Run locally

You need Python 3.9+, an internet connection, and an [OpenAI API key](https://platform.openai.com/api-keys) with API billing enabled. Transcription and AI selection incur OpenAI API charges. Only download videos you have permission to use and respect YouTube's terms.

```bash
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

Open **http://localhost:8000** in your browser. Enter your API key in the form, or set the `OPENAI_API_KEY` environment variable before starting the server. An FFmpeg binary is supplied by `imageio-ffmpeg` on supported platforms; alternatively install FFmpeg on your system. `PORT` changes the listening port.

## How it works & limits

- Supports public YouTube watch, short, live (finished recordings), embed, and youtu.be links, with a known duration of at most 45 minutes. Live, private, age-restricted, unavailable, or region-blocked videos may fail. YouTube may block automated downloads or require authentication; this app does not bypass those restrictions.
- Whisper needs audible speech. The AI chooses one moment based on the transcript, not visual content; results are approximate and the length is a target, not a guarantee. The clip preserves the original aspect ratio and does not add captions.
- The browser sends your key to this server and the server sends it to OpenAI. The app does not write the key to disk or logs. The key stays in the input field until the page is closed or refreshed. If deploying remotely, use HTTPS and access controls; this simple server has no authentication and is intended for personal local use, not public hosting.
- Rendered clips are saved under `clips/` and persist until you delete them. Temporary source video and audio files are deleted when processing finishes. Job status is held in memory and is lost on server restart. At most two jobs run at once.
- Videos are downloaded at up to 720p where available and may be rejected over 1 GB. Processing time and API costs increase with video length. Don't expose the app to untrusted users.

## Tests

```bash
python -m unittest discover -s tests
```
