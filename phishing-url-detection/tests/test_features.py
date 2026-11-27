import unittest

from src.features import FEATURE_NAMES, extract_features, normalize_input_url


class URLFeatureTests(unittest.TestCase):
    def test_extracts_features_without_network_access(self) -> None:
        url = "https://login.example.com/account?user=1&verify=yes"
        features = extract_features(url)

        self.assertEqual(list(features), FEATURE_NAMES)
        self.assertEqual(features["has_https"], 1)
        self.assertEqual(features["domain_length"], len("login.example.com"))
        self.assertEqual(features["subdomain_count"], 1)
        self.assertEqual(features["keyword_count"], 3)
        self.assertEqual(features["query_parameter_count"], 2)

    def test_detects_ip_address_and_shortener(self) -> None:
        self.assertEqual(extract_features("http://192.0.2.1/login")["has_ip"], 1)
        self.assertEqual(extract_features("https://bit.ly/abc")["has_shortener"], 1)

    def test_normalizes_domain_without_opening_it(self) -> None:
        self.assertEqual(normalize_input_url("example.com"), "https://example.com")

    def test_rejects_empty_malformed_and_credential_urls(self) -> None:
        for value in ("", "http://", "https://user:pass@example.com"):
            with self.subTest(value=value), self.assertRaises(ValueError):
                normalize_input_url(value)


if __name__ == "__main__":
    unittest.main()
