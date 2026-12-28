# Piper Persian Page Reader (Seekable Player)

## 1) Install server dependencies
```bash
cd ~/Persian-TTS
source .venv/bin/activate
pip install flask flask-cors
```

Copy `server.py` from this package into `~/Persian-TTS/server.py`.
Keep the model folder at:
`~/Persian-TTS/Mana-Persian-Piper/fa_IR-mana-medium.onnx`

## 2) Start the server
```bash
cd ~/Persian-TTS
source .venv/bin/activate
python server.py
```
Check `http://127.0.0.1:8765/health`. It should show `{"status":"ok"}`.

## 3) Load the extension
1. Open `chrome://extensions`
2. Enable Developer mode.
3. Remove/disable the older Piper extension version.
4. Choose "Load unpacked".
5. Select this package's `extension` folder.

## 4) Use
Open a webpage, click the extension, then click "خواندن صفحه فعلی".
The browser's audio player provides play/pause and a seek bar. Drag/click the seek bar to jump to a different time.
