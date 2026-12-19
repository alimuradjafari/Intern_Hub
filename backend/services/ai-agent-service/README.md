# InternHub AI Agent Service

Internal FastAPI service for consented PDF extraction and internship matching.

The service trusts student identity only when supplied by an authenticated backend service using `X-Service-Key`. It never creates accounts and never changes an application to `APPLIED`.

Development email delivery is disabled unless both the platform setting and `EMAIL_DELIVERY_ENABLED=true` explicitly enable it.

`GROQ_MODEL` optionally selects the primary extraction model and defaults to `openai/gpt-oss-120b`. Unavailable models fall back safely without exposing CV content in logs.

Run locally:

```powershell
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn main:app --port 8000
```
