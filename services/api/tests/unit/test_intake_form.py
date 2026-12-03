import pytest
from pydantic import ValidationError

from app.schemas.analysis_request import IntakeForm

SYMPTOMS = {
    "rapid_change": "yes",
    "bleeding": "no",
    "itching": "not_sure",
    "pain": "no",
}


def test_symptoms_only_is_valid_and_the_rest_stay_unanswered() -> None:
    form = IntakeForm(**SYMPTOMS)
    assert form.itching == "not_sure"
    assert form.age_range is None
    assert form.family_history is None


@pytest.mark.parametrize("missing", sorted(SYMPTOMS))
def test_every_symptom_is_required(missing: str) -> None:
    # ADR 0005 KI-7: an unanswered symptom must not silently become "no".
    answers = {k: v for k, v in SYMPTOMS.items() if k != missing}
    with pytest.raises(ValidationError):
        IntakeForm(**answers)


@pytest.mark.parametrize("value", ["true", "Yes", "maybe", ""])
def test_symptoms_accept_only_yes_no_not_sure(value: str) -> None:
    with pytest.raises(ValidationError):
        IntakeForm(**{**SYMPTOMS, "bleeding": value})


def test_optional_answers_use_the_database_values() -> None:
    form = IntakeForm(
        **SYMPTOMS,
        family_history="yes",
        age_range="50_69",
        sex_at_birth="prefer_not_to_say",
        body_location="trunk",
        duration_range="1_to_12_months",
    )
    assert form.body_location == "trunk"
    with pytest.raises(ValidationError):
        IntakeForm(**SYMPTOMS, body_location="arm")


def test_unknown_fields_are_dropped_never_kept() -> None:
    # Nothing beyond the approved intake columns is collected or stored.
    form = IntakeForm(**SYMPTOMS, notes="free text")
    assert "notes" not in form.model_dump()
