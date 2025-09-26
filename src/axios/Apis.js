// stationsApi.js
import axios from "axios";

const BASE_URL = "https://backend.chargeevya.com/api/mobile";
const API_URL = `${BASE_URL}/getstations`; // ✅ fixed template literal

const DEFAULT_IMAGE = require("../assets/images/home/m1.png");

// Transform API response into usable station data
const transformStationData = (site, index) => {
  const allConnectors =
    site.stations?.flatMap((station) =>
      station.ports?.map((port) => port.connectorType) || []
    ) || [];

  const uniqueConnectors = Array.from(new Set(allConnectors));

  return {
    id: site.siteId || `station-${index}-${Date.now()}`,
    name: site.siteName || "Unnamed Station",
    address: site.locations?.[0]?.address || "Address not available",
    coordinates: {
      latitude: parseFloat(site.locations?.[0]?.latitude) || 0,
      longitude: parseFloat(site.locations?.[0]?.longitude) || 0,
    },
    available: site.availablePorts || 0,
    totalPorts: site.totalPorts || 0,
    totalStations: site.totalStations || 0,
    managerName: site.managerName || "Not specified",
    managerPhone: site.managerPhone || "Not specified",
    managerEmail: site.managerEmail || "Not specified",
    connectors: uniqueConnectors.length > 0 ? uniqueConnectors : ["Unknown"],
    originalData: { ...site },
    dataSource: "api",
    image: DEFAULT_IMAGE,
    current_type: "AC/DC",
    power: "60-240 kw",
    price: "₹15-40",
    distance: "20 km",
  };
};

// Core function
const getStations = async ({ location, filters, search, from, to } = {}, signal) => {
  let params = {};

  // Location
  if (location?.latitude != null) params.latitude = location.latitude;
  if (location?.longitude != null) params.longitude = location.longitude;

  // Filters
  if (filters) {
    if (filters.radius != null) params.radius = filters.radius;
    if (filters.connectorType != null) params.connectorType = filters.connectorType;
    if (filters.power != null) params.minPower = filters.power;
    if (filters.chargerType != null) params.powerType = filters.chargerType;
    if (filters.status != null) params.status = filters.status;
    if (filters.evya != null) params.evya = filters.evya;
  }

  // Search
  if (search?.trim() !== "") params.address = search.trim();

  // From / To
  if (from) params.from = from;
  if (to) params.to = to;

  // Remove null/undefined/empty string
  Object.keys(params).forEach((key) => {
    if (params[key] === null || params[key] === undefined || params[key] === "") {
      delete params[key];
    }
  });

  console.log("URL:", `${API_URL}?${new URLSearchParams(params).toString()}`);
  console.log("Params Object:", params);

  const response = await axios.get(API_URL, { params, signal });

  if (response.status === 204) return [];

  const stationsData = Array.isArray(response.data) ? response.data : [];
  return stationsData.map(transformStationData);
};

// Single export object
const StationsService = {
  getStations,
  getStationsByFilters: (filters, signal) => getStations({ filters }, signal),
  getStationsBySearch: (search, signal) => getStations({ search }, signal),
  getStationsByLocation: (location, signal) => getStations({ location }, signal),
  getStationsByFromTo: (from, to, signal) => getStations({ from, to }, signal),

  // ✅ Get all EV Brands
  getBrands: async () => {
    try {
      const res = await axios.get(`${BASE_URL}/evBrand`);
      return res?.data;
    } catch (err) {
      console.error("Error fetching brands:", err);
      throw err;
    }
  },

  // ✅ Decode VIN (using NHTSA public API)
  decodeVin: async (vinNumber) => {
    if (vinNumber.length !== 17) return null;
    try {
      const res = await axios.get(
        `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVin/${vinNumber}?format=json`
      );
      return res?.data?.Results || [];
    } catch (err) {
      console.error("Error decoding VIN:", err);
      throw err;
    }
  },

  // ✅ Add a new EV
  addVehicle: async (vehicleData) => {
    try {
      const res = await axios.post(`${BASE_URL}/addEV`, vehicleData);
      return res?.data;
    } catch (err) {
      console.error("Error adding vehicle:", err);
      throw err;
    }
  },

  // ✅ Fetch user's vehicles
  getVehicles: async (userId) => {
    try {
      const res = await axios.get(`${BASE_URL}/myEV/${userId}`);
      return res?.data;
    } catch (err) {
      console.error("Error fetching vehicles:", err);
      throw err;
    }
  },

  // ✅ Fetch user details
  getUserDetails: async (userId) => {
    try {
      const res = await axios.get(`${BASE_URL}/userDetails/${userId}`);
      return res?.data;
    } catch (err) {
      console.error("Error fetching user details:", err);
      throw err;
    }
  },
};

export default StationsService;
