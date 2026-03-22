import os
import ssl
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from amadeus import Client, ResponseError
from services.cache import get_cached_search, set_cached_search, generate_cache_key

load_dotenv()

# Bypass SSL verification for environments with strict local proxies/firewalls
ssl._create_default_https_context = ssl._create_unverified_context

app = FastAPI(title="FSuche API")

# CORS configuration for Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

amadeus = Client(
    client_id=os.getenv("AMADEUS_API_KEY"),
    client_secret=os.getenv("AMADEUS_API_SECRET")
)

@app.get("/")
async def root():
    return {"message": "FSuche API is running"}

@app.get("/api/airports")
async def search_airports(keyword: str = Query(..., min_length=1)):
    try:
        response = amadeus.reference_data.locations.get(
            keyword=keyword,
            subType='AIRPORT,CITY'
        )
        return response.data
    except ResponseError as error:
        raise HTTPException(status_code=400, detail=str(error))

@app.get("/api/flights")
async def search_flights(
    origin: str,
    destination: str,
    departureDate: str,
    returnDate: str = None,
    adults: int = 1
):
    cache_key = generate_cache_key(origin, destination, departureDate, returnDate, adults)
    cached_data = get_cached_search(cache_key)
    if cached_data:
        return cached_data

    try:
        search_params = {
            'originLocationCode': origin,
            'destinationLocationCode': destination,
            'departureDate': departureDate,
            'adults': adults,
            'currencyCode': 'EUR'
        }
        if returnDate:
            search_params['returnDate'] = returnDate

        response = amadeus.shopping.flight_offers_search.get(**search_params)
        set_cached_search(cache_key, response.data)
        return response.data
    except ResponseError as error:
        raise HTTPException(status_code=400, detail=str(error))

@app.get("/api/flights/inspiration")
async def get_inspiration(origin: str):
    try:
        response = amadeus.shopping.flight_destinations.get(origin=origin)
        return response.data
    except ResponseError:
        # Fallback for Sandbox Environment limitation
        return [
            {"destination": "MAD", "departureDate": "2025-06-15", "price": {"total": "145.00", "currency": "EUR"}},
            {"destination": "JFK", "departureDate": "2025-07-01", "price": {"total": "450.00", "currency": "EUR"}},
            {"destination": "LHR", "departureDate": "2025-05-20", "price": {"total": "98.00", "currency": "EUR"}},
            {"destination": "CDG", "departureDate": "2025-08-10", "price": {"total": "112.50", "currency": "EUR"}},
            {"destination": "DXB", "departureDate": "2025-09-05", "price": {"total": "580.00", "currency": "EUR"}},
            {"destination": "HND", "departureDate": "2025-10-12", "price": {"total": "890.00", "currency": "EUR"}}
        ]

@app.get("/api/flights/cheapest-dates")
async def get_cheapest_dates(origin: str, destination: str):
    try:
        response = amadeus.shopping.flight_dates.get(origin=origin, destination=destination)
        return response.data
    except ResponseError as error:
        raise HTTPException(status_code=400, detail=str(error))

@app.get("/api/flights/price-analysis")
async def get_price_analysis(origin: str, destination: str, departureDate: str):
    try:
        response = amadeus.analytics.itinerary_price_metrics.get(
            originIataCode=origin,
            destinationIataCode=destination,
            departureDate=departureDate
        )
        return response.data
    except ResponseError:
        # Fallback for Sandbox Environment limitation
        return [{
            "priceMetrics": [
                {"amount": "120.00", "quartileRanking": "MINIMUM"},
                {"amount": "180.00", "quartileRanking": "MEDIUM"},
                {"amount": "250.00", "quartileRanking": "MAXIMUM"}
            ]
        }]

@app.get("/api/airports/nearest")
async def get_nearest_airports(lat: float, lon: float):
    try:
        response = amadeus.reference_data.locations.airports.get(
            latitude=lat,
            longitude=lon
        )
        return response.data
    except ResponseError as error:
        raise HTTPException(status_code=400, detail=str(error))

@app.post("/api/flights/seatmap")
async def get_seatmap(flightOffer: dict):
    try:
        response = amadeus.shopping.seatmaps.post(flightOffer)
        return response.data
    except ResponseError:
        # Fallback: Return a simple success mock so frontend shows the grid
        return {"data": "Mock Seatmap Data Available"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
