from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from .routers import auth, users, products, orders, dashboard
from .database import engine, Base
import traceback

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI()


@app.exception_handler(Exception)
async def generic_exception_handler(request, exc):
    # Print full traceback to server logs for debugging
    traceback.print_exc()
    # Return a JSON error response so frontend can safely parse it
    return JSONResponse(status_code=500, content={"detail": str(exc)})

# CORS configuration
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(dashboard.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the FastAPI Backend"}
