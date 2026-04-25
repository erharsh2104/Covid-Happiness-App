import pandas as pd
import numpy as np
import os

# Paths to the datasets
BASE_DATA_DIR = "repo/datasets/Datasets/"
CONFIRMED_CSV = os.path.join(BASE_DATA_DIR, "covid19_Confirmed_dataset.csv")
DEATHS_CSV = os.path.join(BASE_DATA_DIR, "covid19_deaths_dataset.csv")
HAPPINESS_CSV = os.path.join(BASE_DATA_DIR, "worldwide_happiness_report.csv")

def _load_and_clean_data():
    """
    Internal helper to load and clean datasets based on repo/analysis.py logic.
    Returns: (conf_df, death_df, happiness_df, merged_df, last_date)
    """
    print("[BACKEND_STEP] Loading datasets from CSV")
    confirmed_df = pd.read_csv(CONFIRMED_CSV)
    deaths_df = pd.read_csv(DEATHS_CSV)
    happiness_df = pd.read_csv(HAPPINESS_CSV)

    # Standardize COVID data
    # Aggregate at country level
    conf_country = confirmed_df.groupby("Country/Region").sum(numeric_only=True)
    if "Lat" in conf_country.columns:
        conf_country = conf_country.drop(columns=["Lat", "Long"])
        
    death_country = deaths_df.groupby("Country/Region").sum(numeric_only=True)
    if "Lat" in death_country.columns:
        death_country = death_country.drop(columns=["Lat", "Long"])

    # Standardize country names to match Happiness dataset
    rename_map = {
        "US": "United States",
        "Korea, South": "South Korea",
        "Czechia": "Czech Republic",
        "Burma": "Myanmar",
        "Eswatini": "Swaziland",
        "West Bank and Gaza": "Palestinian Territories"
    }

    conf_country = conf_country.rename(index=rename_map).groupby(level=0).sum()
    death_country = death_country.rename(index=rename_map).groupby(level=0).sum()

    # Prepare Happiness dataset
    happiness_df = happiness_df.rename(columns={"Country or region": "Country"}).set_index("Country")

    # Get the last date from columns
    last_date = conf_country.columns[-1]

    # Intersect countries available in both datasets for the merged view
    common_countries = conf_country.index.intersection(happiness_df.index)
    
    # We keep the full data for time series, but merged is for the common subset
    merged = happiness_df.loc[common_countries].copy()
    merged["Total Cases"] = conf_country.loc[common_countries, last_date]
    merged["Total Deaths"] = death_country.loc[common_countries, last_date]
    
    # Add index back as a column for easier JSON conversion
    merged = merged.reset_index().rename(columns={"index": "Country"})

    return conf_country, death_country, happiness_df, merged, last_date

def get_summary_stats():
    """Get global totals and top-level summary metrics."""
    print("[BACKEND_START] get_summary_stats")
    try:
        conf_country, death_country, happiness_df, merged, last_date = _load_and_clean_data()
        
        total_cases = int(conf_country[last_date].sum())
        total_deaths = int(death_country[last_date].sum())
        num_countries = len(conf_country.index)
        
        result = {
            "total_cases": total_cases,
            "total_deaths": total_deaths,
            "num_countries": num_countries,
            "latest_date": str(last_date)
        }
        print(f"[BACKEND_SUCCESS] get_summary_stats: {result}")
        return result
    except Exception as e:
        print(f"[BACKEND_ERROR] get_summary_stats failed: {str(e)}")
        raise

def get_top_countries(metric: str = "Total Cases", limit: int = 10):
    """Get top countries by a specific metric (Cases, Deaths, Happiness Score)."""
    print(f"[BACKEND_START] get_top_countries with metric={metric}, limit={limit}")
    try:
        conf_country, death_country, happiness_df, merged, last_date = _load_and_clean_data()
        
        if metric == "Total Cases":
            df = merged[["Country", "Total Cases"]].sort_values("Total Cases", ascending=False)
            df = df.rename(columns={"Total Cases": "value", "Country": "country"})
        elif metric == "Total Deaths":
            df = merged[["Country", "Total Deaths"]].sort_values("Total Deaths", ascending=False)
            df = df.rename(columns={"Total Deaths": "value", "Country": "country"})
        elif metric == "Happiness Score":
            df = merged[["Country", "Score"]].sort_values("Score", ascending=False)
            df = df.rename(columns={"Score": "value", "Country": "country"})
        else:
            # Fallback to Happiness Score if metric is unrecognized
            df = merged[["Country", "Score"]].sort_values("Score", ascending=False)
            df = df.rename(columns={"Score": "value", "Country": "country"})

        result = df.head(limit).to_dict(orient="records")
        print(f"[BACKEND_SUCCESS] get_top_countries: returned {len(result)} records")
        return result
    except Exception as e:
        print(f"[BACKEND_ERROR] get_top_countries failed: {str(e)}")
        raise

def get_merged_data():
    """Get the full merged dataset (Happiness + COVID stats) for scatter plots and table views."""
    print("[BACKEND_START] get_merged_data")
    try:
        _, _, _, merged, _ = _load_and_clean_data()
        
        # Ensure column names match the spec exactly
        # Spec says: ["Country", "Score", "GDP per capita", "Social support", "Healthy life expectancy", "Freedom to make life choices", "Generosity", "Perceptions of corruption", "Total Cases", "Total Deaths"]
        # Our CSV has: ["Overall rank", "Score", "GDP per capita", "Social support", "Healthy life expectancy", "Freedom to make life choices", "Generosity", "Perceptions of corruption"]
        
        result = merged.to_dict(orient="records")
        print(f"[BACKEND_SUCCESS] get_merged_data: returned {len(result)} records")
        return result
    except Exception as e:
        print(f"[BACKEND_ERROR] get_merged_data failed: {str(e)}")
        raise

def get_correlation_matrix():
    """Calculate the correlation matrix for all numeric columns."""
    print("[BACKEND_START] get_correlation_matrix")
    try:
        _, _, _, merged, _ = _load_and_clean_data()
        
        # Select numeric columns
        numeric_df = merged.select_dtypes(include=[np.number])
        # Drop 'Overall rank' if it exists as it's not a metric
        if "Overall rank" in numeric_df.columns:
            numeric_df = numeric_df.drop(columns=["Overall rank"])
            
        corr = numeric_df.corr()
        
        result = {
            "columns": corr.columns.tolist(),
            "data": corr.values.tolist()
        }
        print(f"[BACKEND_SUCCESS] get_correlation_matrix complete")
        return result
    except Exception as e:
        print(f"[BACKEND_ERROR] get_correlation_matrix failed: {str(e)}")
        raise

def get_time_series(country: str):
    """Get cases and deaths over time for a specific country."""
    print(f"[BACKEND_START] get_time_series for country={country}")
    try:
        # We need the full time series data
        confirmed_df = pd.read_csv(CONFIRMED_CSV)
        deaths_df = pd.read_csv(DEATHS_CSV)
        
        # Aggregate at country level
        conf_country = confirmed_df.groupby("Country/Region").sum(numeric_only=True)
        death_country = deaths_df.groupby("Country/Region").sum(numeric_only=True)
        
        # Clean columns
        if "Lat" in conf_country.columns:
            conf_country = conf_country.drop(columns=["Lat", "Long"])
        if "Lat" in death_country.columns:
            death_country = death_country.drop(columns=["Lat", "Long"])
            
        # Handle country rename (same as cleaning logic)
        rename_map = {
            "US": "United States",
            "Korea, South": "South Korea",
            "Czechia": "Czech Republic",
            "Burma": "Myanmar",
            "Eswatini": "Swaziland",
            "West Bank and Gaza": "Palestinian Territories"
        }
        
        # Check if requested country is in the rename map keys or values
        # The user might pass "US" or "United States"
        
        # Apply renaming to the whole DF indices
        conf_country = conf_country.rename(index=rename_map).groupby(level=0).sum()
        death_country = death_country.rename(index=rename_map).groupby(level=0).sum()
        
        if country not in conf_country.index:
            print(f"[BACKEND_STEP] Country '{country}' not found in confirmed dataset")
            return []
            
        country_conf = conf_country.loc[country]
        country_death = death_country.loc[country]
        
        result = []
        for date in country_conf.index:
            result.append({
                "date": str(date),
                "cases": int(country_conf[date]),
                "deaths": int(country_death[date])
            })
            
        print(f"[BACKEND_SUCCESS] get_time_series: returned {len(result)} data points")
        return result
    except Exception as e:
        print(f"[BACKEND_ERROR] get_time_series failed: {str(e)}")
        raise
