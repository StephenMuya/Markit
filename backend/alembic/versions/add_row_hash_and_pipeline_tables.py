"""add row_hash and pipeline dlq and checkpoint tables

Revision ID: b4e8c391f125
Revises: a3f9c182d047
Create Date: 2026-08-31 15:10:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b4e8c391f125'
down_revision: Union[str, None] = 'a3f9c182d047'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # ── 1. Add row_hash column and index to properties ─────────────────────────
    op.add_column(
        'properties',
        sa.Column(
            'row_hash',
            sa.String(64),
            nullable=True,
            comment='Deterministic BLAKE2b hash of non-key attributes for zero-write dirty checking',
        ),
    )
    op.create_index('ix_properties_row_hash', 'properties', ['row_hash'], unique=False)

    # ── 2. Create pipeline_dlq table ──────────────────────────────────────────
    op.create_table(
        'pipeline_dlq',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True, nullable=False),
        sa.Column('pipeline_name', sa.String(64), nullable=False, server_default='pluto_pipeline',
                  comment='Identifier of the originating ETL pipeline'),
        sa.Column('bbl', sa.String(10), nullable=True,
                  comment='Tax lot BBL if present in the raw record'),
        sa.Column('error_type', sa.String(64), nullable=False,
                  comment='Category of error (INVALID_BBL, SCHEMA_VALIDATION_ERROR, DOMAIN_INVARIANT_VIOLATION)'),
        sa.Column('error_message', sa.Text(), nullable=False,
                  comment='Detailed validation or invariant violation message'),
        sa.Column('error_fields', sa.JSON(), nullable=True,
                  comment='List of specific column names that triggered the failure'),
        sa.Column('raw_payload', sa.JSON(), nullable=True,
                  comment='Original unparsed string dictionary as extracted from source'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False,
                  comment='Timestamp when this quarantine record was created'),
    )
    op.create_index('ix_pipeline_dlq_pipeline_name', 'pipeline_dlq', ['pipeline_name'], unique=False)
    op.create_index('ix_pipeline_dlq_bbl', 'pipeline_dlq', ['bbl'], unique=False)
    op.create_index('ix_pipeline_dlq_error_type', 'pipeline_dlq', ['error_type'], unique=False)

    # ── 3. Create pipeline_checkpoints table ──────────────────────────────────
    op.create_table(
        'pipeline_checkpoints',
        sa.Column('id', sa.Integer(), primary_key=True, autoincrement=True, nullable=False),
        sa.Column('pipeline_name', sa.String(64), nullable=False,
                  comment='Identifier of the ETL pipeline'),
        sa.Column('dataset_identifier', sa.String(255), nullable=False,
                  comment='Source URI, filename, or release tag'),
        sa.Column('chunk_index', sa.Integer(), nullable=False,
                  comment='Latest fully committed chunk index'),
        sa.Column('rows_processed', sa.BigInteger(), nullable=False, server_default='0',
                  comment='Cumulative row count processed'),
        sa.Column('status', sa.String(20), nullable=False, server_default='COMMITTED',
                  comment='Checkpoint status: IN_PROGRESS, COMMITTED, FAILED'),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False,
                  comment='Timestamp when this checkpoint was updated'),
        sa.UniqueConstraint('pipeline_name', 'dataset_identifier', name='uq_pipeline_dataset'),
    )
    op.create_index('ix_pipeline_checkpoints_pipeline_name', 'pipeline_checkpoints', ['pipeline_name'], unique=False)


def downgrade() -> None:
    # ── Drop pipeline_checkpoints table ───────────────────────────────────────
    op.drop_index('ix_pipeline_checkpoints_pipeline_name', table_name='pipeline_checkpoints')
    op.drop_table('pipeline_checkpoints')

    # ── Drop pipeline_dlq table ───────────────────────────────────────────────
    op.drop_index('ix_pipeline_dlq_error_type', table_name='pipeline_dlq')
    op.drop_index('ix_pipeline_dlq_bbl', table_name='pipeline_dlq')
    op.drop_index('ix_pipeline_dlq_pipeline_name', table_name='pipeline_dlq')
    op.drop_table('pipeline_dlq')

    # ── Drop row_hash column from properties ──────────────────────────────────
    op.drop_index('ix_properties_row_hash', table_name='properties')
    op.drop_column('properties', 'row_hash')
