from io import BytesIO
import wave

from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from piper import PiperVoice

app = Flask(__name__)
CORS(app)

MODEL_PATH = "Mana-Persian-Piper/fa_IR-mana-medium.onnx"
MAX_CHARS = 20000

print("Loading Persian Piper model...")
voice = PiperVoice.load(MODEL_PATH)
print("Persian voice loaded successfully.")


def split_text(text, max_length=400):
    text = " ".join(text.split())
    chunks = []

    while len(text) > max_length:
        split_at = text.rfind(" ", 0, max_length)
        if split_at < 1:
            split_at = max_length
        chunks.append(text[:split_at].strip())
        text = text[split_at:].strip()

    if text:
        chunks.append(text)

    return chunks


@app.route("/health", methods=["GET"])
def health():
    return jsonify(status="ok")


@app.route("/synthesize", methods=["POST", "OPTIONS"])
def synthesize():
    if request.method == "OPTIONS":
        return Response(status=204)

    payload = request.get_json(silent=True) or {}
    text = str(payload.get("text", "")).strip()

    if not text:
        return jsonify(error="متنی برای خواندن دریافت نشد."), 400

    if len(text) > MAX_CHARS:
        return jsonify(error=f"متن خیلی طولانی است؛ حداکثر {MAX_CHARS} نویسه مجاز است."), 413

    try:
        audio_parts = []
        audio_params = None

        for chunk in split_text(text):
            buffer = BytesIO()
            with wave.open(buffer, "wb") as part_file:
                voice.synthesize_wav(chunk, part_file)

            buffer.seek(0)
            with wave.open(buffer, "rb") as part_file:
                params = part_file.getparams()
                if audio_params is None:
                    audio_params = params
                elif (
                    params.nchannels != audio_params.nchannels
                    or params.sampwidth != audio_params.sampwidth
                    or params.framerate != audio_params.framerate
                    or params.comptype != audio_params.comptype
                ):
                    raise ValueError("تنظیمات صوتی بخش‌های تولیدشده یکسان نیست.")
                audio_parts.append(part_file.readframes(part_file.getnframes()))

        output = BytesIO()
        with wave.open(output, "wb") as final_file:
            final_file.setparams(audio_params)
            final_file.writeframes(b"".join(audio_parts))

        output.seek(0)
        return Response(
            output.read(),
            mimetype="audio/wav",
            headers={"Content-Disposition": 'inline; filename="page.wav"'}
        )

    except Exception as error:
        app.logger.exception("Speech synthesis failed")
        return jsonify(error=f"خطا در تولید صدا: {str(error)}"), 500


if __name__ == "__main__":
    print("Piper HTML Reader server: http://127.0.0.1:8765")
    app.run(host="127.0.0.1", port=8765, debug=False)
