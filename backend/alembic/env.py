"""
Alembic entrypoint proxy.
Delegates to environment_config.py to prevent name confusion with the root .env file.
"""

from alembic.environment_config import (  # noqa: F401
    run_migrations_offline,
    run_migrations_online,
    main,
)

main()

