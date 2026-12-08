"""The SkinAI V2 data notice: one versioned source for every client.

Each section restates a documented design decision, so the notice and the
architecture cannot drift silently. Sources: docs/architecture/DATA_MODEL.md
(D1-D5), ADR 0002 (storage), ADR 0003 (AI explanations), ADR 0004 (sign-in).
Change `NOTICE_VERSION` and `NOTICE_UPDATED_ON` with any wording change.
"""

from datetime import date

from app.schemas.privacy import PrivacyNotice, PrivacySection

NOTICE_VERSION = "2026-12-03"
NOTICE_UPDATED_ON = date(2026, 12, 3)
# DATA_MODEL.md decision D5.
PURGE_WITHIN_DAYS = 30

_AT_A_GLANCE = [
    "SkinAI is a learning tool. It does not diagnose, and it never replaces a "
    "healthcare professional.",
    "Your photos are kept in private storage. Only you can open them, through "
    "links that expire after a few minutes.",
    "We only ask for what the analysis uses, and every question is optional.",
    "The AI that writes explanations never decides your result, and it never "
    "sees your photo or your name.",
    f"When you delete an analysis, its photo and results are removed within "
    f"{PURGE_WITHIN_DAYS} days.",
]

_SECTIONS = [
    PrivacySection(
        id="collect",
        title="What we collect and why",
        summary="Only what an educational skin check needs.",
        points=[
            "Your sign-in email and password, held by our sign-in provider so "
            "you can access your account. SkinAI's own database never stores "
            "your password.",
            "Your first and last name, only if you choose to add them. They "
            "appear on your account screen, never next to your analyses.",
            "The photo you submit, so the model can analyze it and you can "
            "look back at it later.",
            "Your questionnaire answers (age range, sex at birth, body area, "
            "how long the spot has been there, and yes, no, or not sure "
            "answers about changes and symptoms). They are evidence for the "
            "expert system.",
            "Each result: the model's scores, the expert system's reasoning, "
            "and the model and rule versions used, so every result can be "
            "explained and checked later.",
        ],
    ),
    PrivacySection(
        id="not_collected",
        title="What we don't collect",
        summary="We leave out anything the analysis does not need.",
        points=[
            "No medical history, medications, or exact birth date.",
            "No location, contacts, or other apps' data.",
            "No advertising or third-party tracking.",
            "An unanswered question stays unanswered. We never fill in a "
            "default answer for you.",
        ],
    ),
    PrivacySection(
        id="storage",
        title="Where your data is kept",
        summary="In one private database and one private photo store.",
        points=[
            "Records are stored in a PostgreSQL database and photos in private "
            "storage, both hosted by Supabase in the United States.",
            "Data is encrypted while it travels and while it is stored.",
            "The app only talks to SkinAI's own server. It never reads the "
            "database or photo store directly.",
        ],
    ),
    PrivacySection(
        id="access",
        title="Who can see your data",
        summary="You, through your account.",
        points=[
            "SkinAI's server checks that an analysis belongs to you before "
            "showing it or its photo. Other users can never see it.",
            "A small number of team members who maintain the system can access "
            "the database, with restricted accounts, to keep it running.",
            "We do not sell your data or share it for advertising.",
        ],
    ),
    PrivacySection(
        id="ai",
        title="How AI is used",
        summary="Two different systems, with different jobs.",
        points=[
            "An image model scores your photo, and a rule-based expert system "
            "turns those scores and your answers into the result. Both run on "
            "SkinAI's server.",
            "A separate language model may write a plain-language explanation "
            "of that result. It receives only the structured result, never "
            "your photo or your name, and it cannot change the result.",
        ],
    ),
    PrivacySection(
        id="reminders",
        title="Check-up reminders",
        summary="They stay on your phone.",
        points=[
            "Reminders are scheduled on your device. Nothing about them is "
            "sent to our server.",
            "The reminder text is generic, so it shows no health details on "
            "your lock screen.",
        ],
    ),
    PrivacySection(
        id="keep_delete",
        title="Keeping and deleting",
        summary="You decide what stays.",
        points=[
            f"Deleting an analysis removes its photo and results within "
            f"{PURGE_WITHIN_DAYS} days.",
            "Deleting your account removes your profile and all your analyses, "
            "then closes your sign-in account.",
        ],
    ),
    PrivacySection(
        id="choices",
        title="Your choices",
        summary="Controls you have in the app.",
        points=[
            "Add, change, or remove your name in Personal details.",
            "Skip any questionnaire question.",
            "Turn reminders on or off in Notifications.",
            "Sign out of other devices in Password & security.",
        ],
    ),
]


def get_privacy_notice() -> PrivacyNotice:
    return PrivacyNotice(
        version=NOTICE_VERSION,
        updated_on=NOTICE_UPDATED_ON,
        applies_to="SkinAI V2",
        at_a_glance=_AT_A_GLANCE,
        sections=_SECTIONS,
    )
