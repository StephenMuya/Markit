"""
Pydantic V2 Schemas for Real Estate Analytics & Market Aggregations.
"""

from __future__ import annotations

from pydantic import BaseModel, Field


class BoroughValuationSummary(BaseModel):
    """Aggregate valuation totals and property counts per NYC borough."""
    borough: str = Field(description="Borough code (MN, BK, QN, BX, SI)")
    borough_name: str = Field(description="Full borough name")
    total_properties: int = Field(description="Count of tax lots")
    total_assessed_value: float = Field(description="Sum of total assessed valuation ($)")
    total_land_value: float = Field(description="Sum of land assessment valuation ($)")
    avg_assessed_value: float = Field(description="Mean assessed valuation per lot ($)")
    avg_built_far: float = Field(description="Mean built floor area ratio")


class LandUseDistributionItem(BaseModel):
    """Distribution counts and percentage of properties by NYC DCP Land Use code."""
    landuse_code: str = Field(description="2-digit land use category code (01-11)")
    landuse_name: str = Field(description="DCP descriptive land use name")
    property_count: int = Field(description="Number of properties in category")
    total_building_area: float = Field(description="Sum of gross building area (sqft)")
    percentage_of_total: float = Field(description="Percentage of total NYC tax lots")


class FARDensityItem(BaseModel):
    """Floor Area Ratio (FAR) density utilization comparison per borough."""
    borough: str
    borough_name: str
    avg_built_far: float = Field(description="Average Built FAR")
    avg_resid_far: float = Field(description="Average Maximum Allowable Residential FAR")
    avg_comm_far: float = Field(description="Average Maximum Allowable Commercial FAR")


class AnalyticsSummaryResponse(BaseModel):
    """Top-level municipal intelligence dashboard summary payload."""
    total_citywide_properties: int
    total_citywide_assessed_value: float
    total_citywide_building_area: float
    borough_breakdown: list[BoroughValuationSummary]
    land_use_distribution: list[LandUseDistributionItem]
    far_density: list[FARDensityItem]
