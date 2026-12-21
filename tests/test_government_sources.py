import unittest
from scripts.check_government_sources import fingerprint

class FingerprintTests(unittest.TestCase):
    def test_marathi_inline_whitespace(self):
        html = """<h1>राज्य कृषी यांत्रिकीकरण योजना</h1><h2>योजनेबद्दल</h2>
        <p>कृषी विभागाची योजना शेतकऱ्यांना विविध कृषी अवजारे उपलब्ध करून देते.</p>
        <h3>अनुदान</h3><p>यंत्र खरेदीसाठी सहाय्य.</p><h3>पात्रता</h3><p>नियम तपासा.</p>
        <h3>आवश्यक <span>कागदपत्रे</span></h3><p>आधार कार्ड, जमीन उतारा, कोटेशन, स्वयं घोषणापत्र.</p>
        <h2>Related Documents</h2>"""
        self.assertEqual(len(fingerprint(html, "state-mechanisation")[0]), 64)
        with self.assertRaises(ValueError):
            fingerprint(html, "birsa")

    def test_english_and_change(self):
        html = """<h1>Per Drop More Crop</h1><h2>About the scheme</h2>
        <p>Support for irrigation equipment and efficient water management for farmers.</p>
        <h3>Benefits</h3><p>Subsidy subject to rules.</p><h3>Eligibility</h3><p>Landholding conditions apply.</p>
        <h3>Documents Required</h3><p>Land records and a recent electricity bill.</p>
        <h2>Related Documents</h2>"""
        self.assertNotEqual(fingerprint(html, "pdmc")[0], fingerprint(html.replace("recent", "current"), "pdmc")[0])

    def test_reject_empty_or_login(self):
        for html in ("<html>Login</html>", "<h1>Per Drop More Crop</h1><p>About scheme</p>"):
            with self.assertRaises(ValueError):
                fingerprint(html, "pdmc")

if __name__ == "__main__":
    unittest.main()
