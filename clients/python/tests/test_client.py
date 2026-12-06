import unittest
from unittest.mock import MagicMock

import requests

from darija_client import Config, TranslatorClient, TranslatorError


def fake_response(status, payload):
    response = MagicMock()
    response.status_code = status
    response.ok = status < 400
    response.json.return_value = payload
    response.text = str(payload)
    return response


class TranslatorClientTest(unittest.TestCase):
    def setUp(self):
        self.session = MagicMock()
        self.client = TranslatorClient(Config(), session=self.session)

    def test_returns_translation(self):
        self.session.post.return_value = fake_response(200, {"translation": "صباح الخير"})
        self.assertEqual(self.client.translate("Good morning"), "صباح الخير")

    def test_sends_source_when_given(self):
        self.session.post.return_value = fake_response(200, {"translation": "x"})
        self.client.translate("Hello", source="English")
        payload = self.session.post.call_args.kwargs["json"]
        self.assertEqual(payload, {"text": "Hello", "source": "English"})

    def test_unauthorized_has_clear_message(self):
        self.session.post.return_value = fake_response(401, {})
        with self.assertRaisesRegex(TranslatorError, "401"):
            self.client.translate("Hello")

    def test_server_error_message_is_passed_on(self):
        self.session.post.return_value = fake_response(502, {"error": "Gemini is down"})
        with self.assertRaisesRegex(TranslatorError, "Gemini is down"):
            self.client.translate("Hello")

    def test_unreachable_server(self):
        self.session.post.side_effect = requests.ConnectionError()
        with self.assertRaisesRegex(TranslatorError, "Cannot reach"):
            self.client.translate("Hello")


if __name__ == "__main__":
    unittest.main()