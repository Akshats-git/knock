import unittest
from unittest.mock import patch

from email_finder import allowed, failed_candidates, fetch_public_page, reacher, smtp_rcpt


class PublicPageTest(unittest.TestCase):
    def test_checks_rules_before_following_a_redirect(self):
        with patch("email_finder.allowed", side_effect=[True, False]) as rules, patch("email_finder.requests.get") as get:
            get.return_value.is_redirect = True
            get.return_value.headers = {"Location": "https://other.example.test/team"}
            self.assertIsNone(fetch_public_page("https://example.test/about"))
            rules.assert_called_with("https://other.example.test/team", "https://other.example.test/")
            get.assert_called_once()
            self.assertFalse(get.call_args.kwargs["allow_redirects"])

    def test_distinguishes_missing_robots_file_from_lookup_failure(self):
        for code, permitted in ((404, True), (403, False), (503, False)):
            with self.subTest(code=code), patch.dict("email_finder._robots", clear=True), patch("email_finder.requests.get") as get:
                get.return_value.ok = False
                get.return_value.status_code = code
                self.assertEqual(allowed("https://example.test/about", "https://example.test/"), permitted)


class MailboxVerificationTest(unittest.TestCase):
    def test_smtp_retains_replies_without_sending_mail(self):
        replies = [
            (250, b"2.1.5 Accepted", "accepted"),
            (550, b"5.1.1 Recipient unknown", "rejected"),
            (550, b"5.7.1 Rejected by policy", "unknown"),
            (451, b"4.7.1 Please try again", "unknown"),
        ]
        for code, reply, expected in replies:
            with self.subTest(code=code, reply=reply), patch("email_finder.smtplib.SMTP") as smtp:
                server = smtp.return_value.__enter__.return_value
                server.mail.return_value = 250, b"OK"
                server.rcpt.return_value = code, reply
                result = smtp_rcpt("mx.example.test", "recipient@example.test")
                self.assertEqual(result.outcome, expected)
                self.assertEqual(result.detail, f"RCPT {code} {reply.split()[0].decode()}")
                server.rset.assert_called_once()
                server.data.assert_not_called()
                server.sendmail.assert_not_called()

    def test_reacher_risk_requires_explicit_catch_all_evidence(self):
        with patch("email_finder.requests.post") as post:
            response = post.return_value
            response.json.return_value = {"is_reachable": "risky", "smtp": {"is_catch_all": False}}
            ambiguous = reacher("http://unused", "recipient@example.test")
            self.assertEqual((ambiguous.outcome, ambiguous.detail), ("unknown", "risky"))
            response.json.return_value["smtp"]["is_catch_all"] = True
            self.assertEqual(reacher("http://unused", "recipient@example.test").outcome, "catch-all")

    def test_a_batch_requires_all_explicit_rejections(self):
        rejected = {"outcome": "rejected"}
        unknown = {"outcome": "unknown"}
        self.assertEqual(failed_candidates([rejected, rejected], 2)[0], "not-found")
        self.assertEqual(failed_candidates([rejected, unknown], 2)[0], "inconclusive")
        self.assertEqual(failed_candidates([rejected], 2)[0], "inconclusive")
        self.assertEqual(failed_candidates([], 0)[0], "inconclusive")
