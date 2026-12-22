"""Run with python -m unittest series.test_audio. No private assets needed."""
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import numpy as np
from scipy.io import wavfile

from series import audio
from town.mac_audio import anh_duy_reference


class AnhDuyReferenceTests(unittest.TestCase):
    def test_clean_machine_and_profile_override(self):
        with TemporaryDirectory() as home, patch.object(Path, "home", return_value=Path(home)):
            language, wav, transcript = anh_duy_reference()
            self.assertEqual(language, "vi")
            self.assertEqual(wav.parent, Path(__file__).resolve().parent / "anh-duy")
            sr, samples = wavfile.read(wav)
            self.assertEqual((sr, samples.shape, samples.dtype), (24000, (174480,), np.int16))
            self.assertTrue(transcript.read_text(encoding="utf-8").strip())
            local = Path(home) / "Documents/Anh Duy Voice"
            local.mkdir(parents=True)
            (local / "profile.json").write_text('{"reference":"custom.wav","language":"vi"}')
            self.assertEqual(anh_duy_reference()[1], wav)
            (local / "custom.wav").touch()
            (local / "ref.txt").touch()
            self.assertEqual(anh_duy_reference()[1], local / "custom.wav")


class VillagePitchTests(unittest.TestCase):
    def test_character_pitch_and_duration(self):
        for sr in (24000, 48000):
            tone = np.sin(2 * np.pi * 200 * np.arange(sr) / sr)
            for role, length in zip("VHMBDP", (100, 100, 100, 119, 114, 95)):
                with self.subTest(sr=sr, role=role):
                    result = audio.village_pitch(tone, role, sr)
                    self.assertEqual(len(result), sr * length // 100)
                    if length == 100:
                        np.testing.assert_array_equal(result, tone)
                    peak = np.argmax(abs(np.fft.rfft(result))) * sr / len(result)
                    self.assertAlmostEqual(peak, 200 * 100 / length, places=5)

    @patch.object(audio, "mac_voice", return_value=True)
    def test_speak_applies_presets_once(self, _provider):
        with TemporaryDirectory() as folder:
            path = Path(folder) / "line.wav"
            samples = np.full(24000, 32000, dtype=np.int16)
            for role, size in (("V", 24000), ("B", 28560)):
                wavfile.write(path, 24000, samples)
                with patch.object(audio, "narrate", return_value=path) as synth:
                    result = audio.speak("lang", "test", path, role=role)
                    synth.assert_called_once_with("test", path, speed=1.5, reference=None)
                sr, line = wavfile.read(result)
                self.assertEqual((sr, len(line)), (24000, size))
                self.assertTrue(np.all(line > 0))

    def test_invention_does_not_use_village_effects(self):
        with patch.object(audio, "_tuan_anh", return_value="voice.wav") as synth:
            audio.speak("phat-minh", "test", "voice.wav")
            synth.assert_called_once()
            with self.assertRaises(ValueError):
                audio.speak("phat-minh", "test", "voice.wav", role="B")
