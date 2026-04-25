"""
FastAPI wrapper for covid_happiness backend.
Run from the project ROOT (same folder that contains repo/ and apps/):

    uvicorn apps.covid_happiness.backend.server:app --reload --port 8000
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any
import importlib
import traceback

# Import the actual data functions
from apps.covid_happiness.backend import main as backend

app = FastAPI(title="COVID Happiness API")

# Allow the Vite dev server (port 5173) to call this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class RpcRequest(BaseModel):
    func: str
    args: dict[str, Any] = {}
    module: str = ""


# Map of exposed function names → callables
ALLOWED_FUNCTIONS: dict[str, Any] = {
    "get_summary_stats": backend.get_summary_stats,
    "get_top_countries": backend.get_top_countries,
    "get_merged_data": backend.get_merged_data,
    "get_correlation_matrix": backend.get_correlation_matrix,
    "get_time_series": backend.get_time_series,
}


@app.post("/rpc")
async def rpc_endpoint(req: RpcRequest):
    """
    Generic RPC endpoint that mirrors the platform's dataEndpoint contract.
    The frontend POSTs { func, args, module } and receives the function's return value as JSON.
    """
    fn = ALLOWED_FUNCTIONS.get(req.func)
    if fn is None:
        raise HTTPException(status_code=404, detail=f"Unknown function: '{req.func}'")

    try:
        result = fn(**req.args)
        return result
    except TypeError as e:
        raise HTTPException(status_code=400, detail=f"Bad arguments for '{req.func}': {e}")
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
def health():
    return {"status": "ok"}
