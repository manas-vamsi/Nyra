"""Pure tool logic shared by the in-process agent and the MCP server.

Keeping these here (rather than duplicating inside react_agent.py and the MCP
server) means there is exactly one implementation of each capability. Everything
is free, needs no API key, and only fetch_weather touches the network.
"""

import ast
import operator

# ---------------------------------------------------------------------------
# calculate — safe arithmetic (no eval)
# ---------------------------------------------------------------------------
_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.Pow: operator.pow,
    ast.Mod: operator.mod,
    ast.FloorDiv: operator.floordiv,
    ast.USub: operator.neg,
    ast.UAdd: operator.pos,
}


def _safe_eval(node):
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return node.value
    if isinstance(node, ast.BinOp) and type(node.op) in _OPS:
        return _OPS[type(node.op)](_safe_eval(node.left), _safe_eval(node.right))
    if isinstance(node, ast.UnaryOp) and type(node.op) in _OPS:
        return _OPS[type(node.op)](_safe_eval(node.operand))
    raise ValueError("unsupported expression")


def calculate(expression: str) -> str:
    """Evaluate a math expression like '(3+4)*2' or '0.18*2450'. Supports
    + - * / ** % // and parentheses."""
    expr = expression.replace("^", "**").strip()
    try:
        value = _safe_eval(ast.parse(expr, mode="eval").body)
    except Exception:
        return f"I couldn't evaluate '{expression}'."
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    return f"{expression} = {value}"


# ---------------------------------------------------------------------------
# convert_units — deterministic, offline
# ---------------------------------------------------------------------------
_UNITS = {
    # length -> meters
    "mm": ("length", 0.001), "cm": ("length", 0.01), "m": ("length", 1.0),
    "km": ("length", 1000.0), "in": ("length", 0.0254), "inch": ("length", 0.0254),
    "ft": ("length", 0.3048), "feet": ("length", 0.3048), "yd": ("length", 0.9144),
    "mi": ("length", 1609.344), "mile": ("length", 1609.344),
    # mass -> grams
    "mg": ("mass", 0.001), "g": ("mass", 1.0), "kg": ("mass", 1000.0),
    "oz": ("mass", 28.3495), "lb": ("mass", 453.592), "lbs": ("mass", 453.592),
}


def convert_units(value: float, from_unit: str, to_unit: str) -> str:
    """Convert between common length (mm,cm,m,km,in,ft,yd,mi), mass
    (mg,g,kg,oz,lb), or temperature (c,f,k) units."""
    f, t = from_unit.lower().strip("s. "), to_unit.lower().strip("s. ")
    temp = {"c", "f", "k", "celsius", "fahrenheit", "kelvin"}
    if f in temp or t in temp:
        c = (
            value if f.startswith("c")
            else (value - 32) * 5 / 9 if f.startswith("f")
            else value - 273.15
        )
        out = (
            c if t.startswith("c")
            else c * 9 / 5 + 32 if t.startswith("f")
            else c + 273.15
        )
        return f"{value}°{from_unit.upper()[:1]} = {round(out, 2)}°{to_unit.upper()[:1]}"
    a, b = _UNITS.get(f), _UNITS.get(t)
    if not a or not b or a[0] != b[0]:
        return f"I can't convert {from_unit} to {to_unit}."
    return f"{value} {from_unit} = {round(value * a[1] / b[1], 4)} {to_unit}"


# ---------------------------------------------------------------------------
# current_time — offline, timezone-aware
# ---------------------------------------------------------------------------
def current_time(timezone: str = "local") -> str:
    """Current date/time. Pass an IANA timezone like 'Asia/Kolkata', or 'local'."""
    from datetime import datetime

    tz = None
    if timezone and timezone.lower() != "local":
        try:
            from zoneinfo import ZoneInfo

            tz = ZoneInfo(timezone)
        except Exception:
            return f"I don't recognize the timezone '{timezone}'."
    now = datetime.now(tz)
    where = f" ({timezone})" if tz else ""
    return now.strftime(f"It's %A, %B %d, %Y, %I:%M %p{where}.")


# ---------------------------------------------------------------------------
# fetch_weather — Open-Meteo, free, no key (needs network)
# ---------------------------------------------------------------------------
async def fetch_weather(location: str) -> str:
    """Current weather for a place via Open-Meteo. Free, no API key."""
    import httpx

    try:
        async with httpx.AsyncClient(timeout=10) as c:
            g = (
                await c.get(
                    "https://geocoding-api.open-meteo.com/v1/search",
                    params={"name": location, "count": 1},
                )
            ).json()
            if not g.get("results"):
                return f"I couldn't find a place called {location}."
            r = g["results"][0]
            w = (
                await c.get(
                    "https://api.open-meteo.com/v1/forecast",
                    params={
                        "latitude": r["latitude"],
                        "longitude": r["longitude"],
                        "current": "temperature_2m,wind_speed_10m",
                    },
                )
            ).json()
            cur = w["current"]
            return (
                f"It's {cur['temperature_2m']}°C in {r['name']} right now, "
                f"wind {cur['wind_speed_10m']} km/h."
            )
    except Exception:
        return "I can't reach the weather service — are we offline?"
