"""
Server-Timing & Observability ASGI Middleware.

Instruments request execution with W3C Server-Timing response headers,
enabling sub-millisecond latency inspection in browser DevTools and API clients.
"""

import time
from typing import Callable

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware


class ServerTimingMiddleware(BaseHTTPMiddleware):
    """
    Measures and injects W3C Server-Timing metrics into HTTP response headers.

    Example Header:
        Server-Timing: total;dur=2.45;desc="Total Latency (ms)"
    """

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        start_time = time.perf_counter()

        # Initialize timing registry on request state
        request.state.timing_metrics = {}

        response = await call_next(request)

        total_duration_ms = (time.perf_counter() - start_time) * 1000.0

        # Build W3C Server-Timing header string
        timing_entries = []
        metrics = getattr(request.state, "timing_metrics", {})
        for metric_name, dur_ms in metrics.items():
            timing_entries.append(f"{metric_name};dur={dur_ms:.2f}")

        timing_entries.append(f'total;dur={total_duration_ms:.2f};desc="Total Time (ms)"')

        response.headers["Server-Timing"] = ", ".join(timing_entries)
        response.headers["X-Response-Time-Ms"] = f"{total_duration_ms:.2f}"

        return response
