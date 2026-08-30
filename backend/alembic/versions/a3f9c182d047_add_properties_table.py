"""add properties table

Revision ID: a3f9c182d047
Revises: d1e70326440b
Create Date: 2026-08-30 19:10:49.552713
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = 'a3f9c182d047'
down_revision: Union[str, None] = 'd1e70326440b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        'properties',

        # 1. Identification & Location
        sa.Column('bbl',       sa.String(10),  primary_key=True, nullable=False,
                  comment='Borough-Block-Lot: 10-digit zero-padded unique lot identifier'),
        sa.Column('address',   sa.String(255), nullable=True),
        sa.Column('borough',   sa.String(5),   nullable=True,
                  comment='2-letter borough code: MN BK QN BX SI'),
        sa.Column('zipcode',   sa.String(10),  nullable=True),
        sa.Column('ownername', sa.String(255), nullable=True),

        # 2. Classification & Zoning
        sa.Column('bldgclass', sa.String(10),  nullable=True),
        sa.Column('landuse',   sa.String(5),   nullable=True,
                  comment='Land use category code (1-11)'),
        sa.Column('zonedist1', sa.String(50),  nullable=True),
        sa.Column('spdist1',   sa.String(50),  nullable=True),
        sa.Column('landmark',  sa.String(500), nullable=True),

        # 3. Building & Lot Dimensions
        sa.Column('bldgarea',   sa.Numeric(12, 2), nullable=False, server_default='0'),
        sa.Column('comarea',    sa.Numeric(12, 2), nullable=False, server_default='0'),
        sa.Column('resarea',    sa.Numeric(12, 2), nullable=False, server_default='0'),
        sa.Column('officearea', sa.Numeric(12, 2), nullable=False, server_default='0'),
        sa.Column('retailarea', sa.Numeric(12, 2), nullable=False, server_default='0'),
        sa.Column('factryarea', sa.Numeric(12, 2), nullable=False, server_default='0'),
        sa.Column('lotarea',    sa.Numeric(12, 2), nullable=False, server_default='0'),
        sa.Column('bldgfront',  sa.Numeric(10, 4), nullable=False, server_default='0'),
        sa.Column('bldgdepth',  sa.Numeric(10, 4), nullable=False, server_default='0'),
        sa.Column('lotfront',   sa.Numeric(10, 4), nullable=False, server_default='0'),
        sa.Column('lotdepth',   sa.Numeric(10, 4), nullable=False, server_default='0'),

        # 4. Characteristics & History
        sa.Column('numfloors',  sa.Numeric(6, 2), nullable=False, server_default='0'),
        sa.Column('numbldgs',   sa.Integer(),      nullable=False, server_default='0'),
        sa.Column('yearbuilt',  sa.Integer(),      nullable=False, server_default='0'),
        sa.Column('yearalter1', sa.Integer(),      nullable=False, server_default='0'),
        sa.Column('unitstotal', sa.Integer(),      nullable=False, server_default='0'),
        sa.Column('unitsres',   sa.Integer(),      nullable=False, server_default='0'),

        # 5. Financials & Air Rights
        sa.Column('assessland', sa.Numeric(14, 2), nullable=False, server_default='0'),
        sa.Column('assesstot',  sa.Numeric(14, 2), nullable=False, server_default='0'),
        sa.Column('builtfar',   sa.Numeric(10, 5), nullable=False, server_default='0'),
        sa.Column('residfar',   sa.Numeric(10, 5), nullable=False, server_default='0'),
        sa.Column('commfar',    sa.Numeric(10, 5), nullable=False, server_default='0'),
        sa.Column('facilfar',   sa.Numeric(10, 5), nullable=False, server_default='0'),

        # 6. Audit
        sa.Column('ingested_at', sa.DateTime(timezone=True),
                  server_default=sa.text('now()'), nullable=False,
                  comment='Timestamp when this record was written by the pipeline'),
    )


def downgrade() -> None:
    op.drop_table('properties')
