import logging
from typing import Any, Optional
from pydantic import BaseModel, model_validator

logger = logging.getLogger(__name__)

class PlutoProperty(BaseModel):
    # 1. Identification & Location
    bbl: str
    address: Optional[str] = None
    borough: Optional[str] = None
    zipcode: Optional[str] = None
    ownername: Optional[str] = None
    
    # 2. Classification & Zoning
    bldgclass: Optional[str] = None
    landuse: Optional[str] = None
    zonedist1: Optional[str] = None
    spdist1: Optional[str] = None
    landmark: Optional[str] = None
    
    # 3. Building & Lot Dimensions
    bldgarea: float = 0.0
    comarea: float = 0.0
    resarea: float = 0.0
    officearea: float = 0.0
    retailarea: float = 0.0
    factryarea: float = 0.0
    lotarea: float = 0.0
    bldgfront: float = 0.0
    bldgdepth: float = 0.0
    lotfront: float = 0.0
    lotdepth: float = 0.0
    
    # 4. Characteristics & History
    numfloors: float = 0.0
    numbldgs: int = 0
    yearbuilt: int = 0
    yearalter1: int = 0
    unitstotal: int = 0
    unitsres: int = 0
    
    # 5. Financials & Air Rights
    assessland: float = 0.0
    assesstot: float = 0.0
    builtfar: float = 0.0
    residfar: float = 0.0
    commfar: float = 0.0
    facilfar: float = 0.0

    @model_validator(mode='before')
    @classmethod
    def clean_raw_dict(cls, data: Any) -> Any:
        """
        Intercepts the raw dictionary and sanitizes it before strict type enforcement.
        """
        if isinstance(data, dict):
            cleaned = {}
            
            # 1. Convert empty strings to None (NULL in Postgres)
            for k, v in data.items():
                if isinstance(v, str) and v.strip() == "":
                    cleaned[k] = None
                else:
                    cleaned[k] = v
            
            # 2. Fix the BBL float issue ('4087860042.00000000' -> '4087860042')
            if cleaned.get('bbl'):
                cleaned['bbl'] = str(cleaned['bbl']).split('.')[0].zfill(10)
                
            # 3. Fix trailing decimals on string codes
            for field in ['zipcode', 'landuse']:
                if cleaned.get(field):
                    cleaned[field] = str(cleaned[field]).split('.')[0]
                    
            # 4. Coerce null numerics to 0
            numeric_fields = [
                'bldgarea', 'comarea', 'resarea', 'officearea', 'retailarea', 'factryarea',
                'lotarea', 'bldgfront', 'bldgdepth', 'lotfront', 'lotdepth', 'numfloors', 
                'numbldgs', 'yearbuilt', 'yearalter1', 'unitstotal', 'unitsres', 
                'assessland', 'assesstot', 'builtfar', 'residfar', 'commfar', 'facilfar'
            ]
            for field in numeric_fields:
                if cleaned.get(field) is None:
                    cleaned[field] = 0
                else:
                    cleaned[field] = float(cleaned[field])
                    
            return cleaned
        return data

def transform_chunk(raw_chunk: list[dict]) -> list[dict]:
    """
    Validates a chunk of raw dictionaries and returns a clean list for bulk insert.
    """
    clean_chunk = []
    for raw_record in raw_chunk:
        try:
            valid_record = PlutoProperty(**raw_record)
            clean_chunk.append(valid_record.model_dump())
        except ValueError as e:
            logger.warning(f"Skipping corrupted record (BBL: {raw_record.get('bbl')}): {e}")
            
    return clean_chunk