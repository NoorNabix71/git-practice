import unittest
from unittest.mock import patch
import app


class Links(unittest.TestCase):
    def test_valid(self):
        for link in ['https://youtu.be/abcdefghijk?t=2', 'https://www.youtube.com/watch?v=abcdefghijk&list=123',
                     'https://youtube.com/shorts/abcdefghijk', 'https://m.youtube.com/live/abcdefghijk']:
            self.assertEqual(app.video_id(link), 'abcdefghijk')

    def test_invalid(self):
        for link in ['https://youtube.com.evil.com/watch?v=abcdefghijk', 'file:///etc/passwd',
                     'https://youtube.com/watch?v=bad', 'https://user@youtube.com/watch?v=abcdefghijk',
                     'https://youtube.com:443/watch?v=abcdefghijk', 'https://youtu.be/abcdefghijk/extra']:
            with self.assertRaises(ValueError):
                app.video_id(link)


class Selection(unittest.TestCase):
    def test_valid_selection(self):
        response = {'choices': [{'message': {'content': '{"start": 10, "end": 42, "title": "A moment", "reason": "Clear point"}'}}]}
        with patch('app.openai_request', return_value=response):
            result = app.choose_clip([{'start': 0, 'end': 60, 'text': 'Hello'}], 60, 45, '', 'key')
        self.assertEqual(result['start'], 10)
        self.assertEqual(result['end'], 42)

    def test_rejects_bad_timestamps(self):
        response = {'choices': [{'message': {'content': '{"start": 10, "end": 200}'}}]}
        with patch('app.openai_request', return_value=response), self.assertRaises(RuntimeError):
            app.choose_clip([{'start': 0, 'end': 60, 'text': 'Hello'}], 60, 45, '', 'key')

    def test_empty_transcript(self):
        with self.assertRaises(RuntimeError):
            app.choose_clip([], 60, 45, '', 'key')


if __name__ == '__main__':
    unittest.main()
