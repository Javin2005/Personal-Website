"""The name now comes only from About.

Removes siteTitle, hero.firstLine and hero.secondLine from the saved
settings, and swaps the old default page description for the new one that
uses {name}. A description you wrote yourself is left alone.

The backend would also work without this (unknown keys are ignored and
stripped when read), but this keeps the stored JSON matching the code.

Revision ID: 0004_name_from_about
"""
from alembic import op
import sqlalchemy as sa

revision = "0004_name_from_about"
down_revision = "0003_api_keys"
branch_labels = None
depends_on = None

OLD_DESCRIPTION = (
    "Christian J. Carlson, Computer Science and Engineering student at LTH, "
    "Lund University. Projects, experience and contact."
)
NEW_DESCRIPTION = (
    "{name}, Computer Science and Engineering student at LTH, "
    "Lund University. Projects, experience and contact."
)

site_settings = sa.table("site_settings", sa.column("id", sa.Integer), sa.column("data", sa.JSON))


def upgrade() -> None:
    bind = op.get_bind()
    if "site_settings" not in sa.inspect(bind).get_table_names():
        return
    for row_id, data in bind.execute(sa.select(site_settings.c.id, site_settings.c.data)).all():
        if not isinstance(data, dict):
            continue
        data = dict(data)
        data.pop("siteTitle", None)
        if isinstance(data.get("hero"), dict):
            data["hero"] = {k: v for k, v in data["hero"].items() if k not in ("firstLine", "secondLine")}
        if data.get("siteDescription") == OLD_DESCRIPTION:
            data["siteDescription"] = NEW_DESCRIPTION
        bind.execute(site_settings.update().where(site_settings.c.id == row_id).values(data=data))


def downgrade() -> None:
    # The removed values can't be brought back; the old code fills them
    # from its own defaults, so there is nothing to undo.
    pass
