import unittest

from schemas import evaluate_dsl_policy, validate_dsl_syntax, validate_resume_payload


class SchemaTests(unittest.TestCase):
    def test_accepts_complete_resume(self):
        valid, errors, profile = validate_resume_payload(
            {
                "name": "Test Student",
                "email": "student@example.test",
                "phone_number": "+92 300 0000000",
                "institute": "Example University",
                "education": "BS Computer Science",
                "cgpa": 3.4,
                "semester": 6,
                "experience_months": 3,
                "skills": ["Python", "React"],
                "projects": ["Internship management portal"],
            }
        )

        self.assertTrue(valid)
        self.assertEqual(errors, [])
        self.assertEqual(profile["semester"], 6)

    def test_rejects_missing_resume_fields(self):
        valid, errors, _ = validate_resume_payload({})
        self.assertFalse(valid)
        self.assertTrue(errors)

    def test_validates_and_evaluates_dsl(self):
        policy = 'CGPA >= 3.0 AND SKILLS CONTAINS ("Python")'
        self.assertEqual(validate_dsl_syntax(policy), (True, []))

        passed, reasons = evaluate_dsl_policy(
            policy,
            {"cgpa": 3.5, "skills": ["Python", "React"]},
        )
        self.assertTrue(passed)
        self.assertEqual(reasons, [])


if __name__ == "__main__":
    unittest.main()
