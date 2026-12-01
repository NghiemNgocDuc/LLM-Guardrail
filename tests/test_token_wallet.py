from app.billing.plans import TOKEN_PLANS, plan_by_slug
from app.services import token_wallet
from app.services.token_wallet import estimate_request_tokens, unlimited_email_set


def test_plans_catalog():
    assert len(TOKEN_PLANS) >= 3
    growth = plan_by_slug("growth")
    assert growth is not None
    assert growth.tokens == 2_000_000


def test_estimate_request_tokens():
    est = estimate_request_tokens("a" * 400, 256)
    assert est >= 256


def test_unlimited_emails_use_explicit_configuration(monkeypatch):
    monkeypatch.setattr(
        token_wallet.settings,
        "BILLING_UNLIMITED_EMAILS",
        " Owner@Example.com, member@example.com, ,owner@example.com ",
    )
    assert unlimited_email_set() == {"owner@example.com", "member@example.com"}


def test_unlimited_emails_empty_configuration_grants_no_exemptions(monkeypatch):
    monkeypatch.setattr(token_wallet.settings, "BILLING_UNLIMITED_EMAILS", "")
    assert unlimited_email_set() == set()
