import asyncio
import json
import os
import subprocess
import edge_tts

EP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(EP_DIR, "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

VOICE = "en-US-BrianMultilingualNeural"
RATE = "+1%"

# Spoken clips follow EP03_BLUEPRINT.md word-for-word in `text` (captions),
# while `ttsText` carries safe pronunciation spelling only for names when needed.
CLIPS = [
    # Babak 0 - Hook (Adegan 1)
    {
        "id": "s01a_hook_widen",
        "scene": 1,
        "beat": 0,
        "text": "A city spends billions widening its highway. The lanes double. Everyone expects the jams to vanish. A few years later, the traffic is right back.",
        "gapAfter": 0.30,
    },
    {
        "id": "s01b_hook_question",
        "scene": 1,
        "beat": 0,
        "text": "Why does adding road so often fail to fix traffic? Researchers have two separate answers, and one of them involves a shortcut that can slow everyone down.",
        "gapAfter": 0.70,
    },
    # Babak 1 - Induced demand (Adegan 2-5)
    {
        "id": "s02_dt_study",
        "scene": 2,
        "beat": 1,
        "text": "Start with the bigger pattern. Two economists, Gilles Duranton and Matthew Turner, studied two hundred twenty-eight US metropolitan areas between 1983 and 2003.",
        "ttsText": "Start with the bigger pattern. Two economists, Gille Duranton and Matthew Turner, studied two hundred twenty-eight US metropolitan areas between 1983 and 2003.",
        "gapAfter": 0.16,
    },
    {
        "id": "s02b_dt_compare",
        "scene": 2,
        "beat": 1,
        "text": "They compared how many lane-kilometers of interstate each area had with how much driving happened on them.",
        "gapAfter": 0.55,
    },
    {
        "id": "s03_dt_estimate",
        "scene": 3,
        "beat": 1,
        "text": "Their best estimate was about one point oh three. In plain terms: add ten percent more interstate lanes, and driving on them rises by about ten percent. The new space fills up.",
        "gapAfter": 0.65,
    },
    {
        "id": "s04a_sources_intro",
        "scene": 4,
        "beat": 1,
        "text": "Where does the extra traffic come from? Mostly three places. People already living there drive more. Trucks and commercial traffic grow.",
        "gapAfter": 0.14,
    },
    {
        "id": "s04b_sources_move",
        "scene": 4,
        "beat": 1,
        "text": "And over time, people and businesses move to cities with better roads. Very little of it came from other roads emptying out.",
        "gapAfter": 0.65,
    },
    {
        "id": "s05a_buses",
        "scene": 5,
        "beat": 1,
        "text": "The researchers also looked at bus service, and found no evidence that more buses reduced total driving. That fits the idea that road space freed by some drivers gets taken by others.",
        "gapAfter": 0.22,
    },
    {
        "id": "s05b_caveat",
        "scene": 5,
        "beat": 1,
        "text": "One caution: the strongest evidence is for interstate highways. For other major roads the pattern looks similar, but the authors call that evidence suggestive.",
        "gapAfter": 0.85,
    },
    # Babak 2 - Braess's paradox (Adegan 6-8)
    {
        "id": "s06_braess_intro",
        "scene": 6,
        "beat": 2,
        "text": "Now a different idea, and it has nothing to do with extra demand. In 1968, the German mathematician Dietrich Braess showed something strange about road networks.",
        "ttsText": "Now a different idea, and it has nothing to do with extra demand. In 1968, the German mathematician Dietrich Bress showed something strange about road networks.",
        "gapAfter": 0.16,
    },
    {
        "id": "s06b_braess_setup",
        "scene": 6,
        "beat": 2,
        "text": "Imagine drivers who each pick the fastest route for themselves, with nobody coordinating.",
        "gapAfter": 0.55,
    },
    {
        "id": "s07a_braess_83",
        "scene": 7,
        "beat": 2,
        "text": "In the classic example, the travel time is eighty-three. Now open a new shortcut. It looks fast, so everyone switches to it.",
        "gapAfter": 0.22,
    },
    {
        "id": "s07b_braess_92",
        "scene": 7,
        "beat": 2,
        "text": "But the shortcut becomes a bottleneck, and the travel time for every driver rises to ninety-two. Everyone is worse off, and no one has a reason to switch back.",
        "gapAfter": 0.60,
    },
    {
        "id": "s08a_conditions",
        "scene": 8,
        "beat": 2,
        "text": "This is Braess's paradox. It does not happen on every road. It needs drivers who choose routes selfishly, and a network and traffic level that fit the pattern.",
        "ttsText": "This is Bress's paradox. It does not happen on every road. It needs drivers who choose routes selfishly, and a network and traffic level that fit the pattern.",
        "gapAfter": 0.18,
    },
    {
        "id": "s08b_separate",
        "scene": 8,
        "beat": 2,
        "text": "It shows that adding a road can backfire in some networks, not that it always does. And Duranton and Turner set it aside as an unusual case. The two ideas are separate.",
        "gapAfter": 0.85,
    },
    # Babak 3 - Seoul, Cheonggyecheon (Adegan 9-10)
    {
        "id": "s09a_seoul_tear",
        "scene": 9,
        "beat": 3,
        "text": "So what happens when a city does the opposite? In Seoul, an elevated expressway and the road beneath it carried about one hundred sixty-eight thousand vehicles a day.",
        "gapAfter": 0.16,
    },
    {
        "id": "s09b_seoul_stream",
        "scene": 9,
        "beat": 3,
        "text": "Between 2003 and 2005, the city tore it down to restore the Cheonggyecheon stream, and the road shrank from four lanes each way to two.",
        "gapAfter": 0.24,
    },
    {
        "id": "s09c_chung_study",
        "scene": 9,
        "beat": 3,
        "text": "A study by Chung, Hwang, and Bae found that right after construction, travel speeds fell and traffic volume rose. Then things shifted. Subway ridership increased, and road trips decreased.",
        "gapAfter": 0.16,
    },
    {
        "id": "s09d_chung_concl",
        "scene": 9,
        "beat": 3,
        "text": "The authors concluded that travelers changed their behavior even after a major disruption.",
        "gapAfter": 0.60,
    },
    {
        "id": "s10a_seoul_reform",
        "scene": 10,
        "beat": 3,
        "text": "Seoul did more than remove a road. It reorganized its buses, and discouraged driving in the center.",
        "gapAfter": 0.16,
    },
    {
        "id": "s10b_seoul_numbers",
        "scene": 10,
        "beat": 3,
        "text": "Across the city, bus ridership rose about fifteen percent and subway ridership about three percent between 2003 and 2008. That is context, not proof that tearing down a road caused it.",
        "gapAfter": 0.85,
    },
    # Babak 4 - Penutup (Adegan 11)
    {
        "id": "s11a_pricing",
        "scene": 11,
        "beat": 4,
        "text": "If widening roads fills them up, and transit alone does not empty them, what does work? Duranton and Turner's conclusion points to one tool: charging for road space at busy times, known as congestion pricing.",
        "gapAfter": 0.24,
    },
    {
        "id": "s11b_tradeoffs",
        "scene": 11,
        "beat": 4,
        "text": "That is their policy conclusion, not something their data tested directly, and it brings its own tradeoffs: fairness, public acceptance, and who pays.",
        "gapAfter": 0.20,
    },
    {
        "id": "s11c_outro",
        "scene": 11,
        "beat": 4,
        "text": "But the core finding stands. More asphalt, by itself, rarely gives drivers their time back.",
        "gapAfter": 3.50,
    },
]


def ffprobe_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        text=True,
    ).strip()
    return float(out)


async def synth_all():
    timeline = []
    t_cursor = 0.25

    for item in CLIPS:
        mp3_path = os.path.join(AUDIO_DIR, f"{item['id']}.mp3")
        wav_path = os.path.join(AUDIO_DIR, f"{item['id']}.wav")
        spoken = item.get("ttsText", item["text"])
        if not os.path.exists(wav_path) or item["id"].startswith(("s10", "s11b", "s11c")):
            communicate = edge_tts.Communicate(spoken, VOICE, rate=RATE, pitch="+0Hz")
            await communicate.save(mp3_path)

            raw_dur = ffprobe_duration(mp3_path)
            fade_out_start = max(0.0, raw_dur - 0.012)
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-i",
                    mp3_path,
                    "-ar",
                    "48000",
                    "-ac",
                    "1",
                    "-c:a",
                    "pcm_s16le",
                    "-af",
                    f"highpass=f=65,afade=t=in:st=0:d=0.010,afade=t=out:st={fade_out_start:.3f}:d=0.010",
                    wav_path,
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )

        dur = ffprobe_duration(wav_path)
        entry = {
            "id": item["id"],
            "scene": item["scene"],
            "beat": item["beat"],
            "speaker": "narrator",
            "text": item["text"],
            "wavFile": f"{item['id']}.wav",
            "startSec": round(t_cursor, 3),
            "durationSec": round(dur, 3),
            "endSec": round(t_cursor + dur, 3),
        }
        timeline.append(entry)
        print(f"Scene {item['scene']:2d} | {item['id']:22s} | {entry['startSec']:6.2f}s -> {entry['endSec']:6.2f}s ({dur:5.2f}s)")
        t_cursor += dur + item["gapAfter"]

    total_dur = round(t_cursor, 2)
    scenes = {}
    for e in timeline:
        s = str(e["scene"])
        if s not in scenes:
            scenes[s] = {"startSec": e["startSec"], "endSec": e["endSec"], "beat": e["beat"]}
        else:
            scenes[s]["endSec"] = e["endSec"]

    manifest = {"totalDurationSec": total_dur, "scenes": scenes, "lines": timeline}
    with open(os.path.join(AUDIO_DIR, "dialogue_timeline.json"), "w") as f:
        json.dump(manifest, f, indent=2)
    print(f"\nTOTAL_DURATION_SEC: {total_dur} ({total_dur/60:.2f} min)")


if __name__ == "__main__":
    asyncio.run(synth_all())
