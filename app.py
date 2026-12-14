import os
import uuid

from flask import (
    Flask,
    render_template,
    request,
    jsonify,
    send_file
)

from generator import generate_melody, export_midi


app = Flask(__name__)

OUTPUT_FOLDER = "generated_music"

os.makedirs(OUTPUT_FOLDER, exist_ok=True)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/generate", methods=["POST"])
def generate():

    try:

        data = request.get_json()

        genre = data.get("genre", "Pop")
        mood = data.get("mood", "Happy")
        instrument = data.get("instrument", "Piano")

        bpm = int(data.get("bpm", 110))
        bpm = max(60, min(180, bpm))

        melody, rhythm = generate_melody(
            genre=genre,
            mood=mood,
            instrument=instrument
        )

        filename = f"{uuid.uuid4().hex}.mid"

        filepath = os.path.join(
            OUTPUT_FOLDER,
            filename
        )

        export_midi(
            melody,
            filepath,
            instrument,
            bpm
        )

        return jsonify({
            "success": True,
            "message": "Your melody has been generated!",
            "notes": melody,
            "bpm": bpm,
            "download_url": f"/download/{filename}"
        })

    except Exception as error:

        print("Generation error:", error)

        return jsonify({
            "success": False,
            "message": "Music generation failed. Please try again."
        }), 500


@app.route("/download/<filename>")
def download(filename):

    if os.path.basename(filename) != filename:
        return jsonify({"error": "Invalid filename"}), 400

    filepath = os.path.join(
        OUTPUT_FOLDER,
        filename
    )

    if not os.path.isfile(filepath):
        return jsonify({"error": "File not found"}), 404

    return send_file(
        filepath,
        as_attachment=True,
        download_name="MelodyAI_Music.mid"
    )


if __name__ == "__main__":
    app.run(debug=True)