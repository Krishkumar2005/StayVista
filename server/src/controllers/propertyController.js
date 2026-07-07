const Property = require("../models/Property");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/properties
// Handles search + filter + sort + pagination all in one endpoint, since
// the frontend listing page needs all four together anyway.
const getProperties = asyncHandler(async (req, res) => {
  const {
    search,
    city,
    minPrice,
    maxPrice,
    minRating,
    amenities,
    propertyType,
    guests,
    sortBy = "createdAt",
    order = "desc",
    page = 1,
    limit = 9,
  } = req.query;

  const query = { isActive: true };

 if (search) {
    const searchRegex = new RegExp(search.trim(), "i");
    query.$or = [
      { name: searchRegex },
      { description: searchRegex },
      { "location.city": searchRegex },
      { "location.state": searchRegex },
    ];
  }

  if (city) {
    query["location.city"] = { $regex: city, $options: "i" };
  }

  if (minPrice || maxPrice) {
    query.pricePerNight = {};
    if (minPrice) query.pricePerNight.$gte = Number(minPrice);
    if (maxPrice) query.pricePerNight.$lte = Number(maxPrice);
  }

  if (minRating) {
    query.rating = { $gte: Number(minRating) };
  }

  if (propertyType) {
    query.propertyType = propertyType;
  }

  if (guests) {
    query.maxGuests = { $gte: Number(guests) };
  }

  if (amenities) {
    // amenities can come as "wifi,pool" from the query string
    const amenityList = amenities.split(",").map((a) => a.trim());
    query.amenities = { $all: amenityList };
  }

  const allowedSortFields = ["pricePerNight", "rating", "createdAt", "name"];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
  const sortOrder = order === "asc" ? 1 : -1;

  const pageNum = Math.max(Number(page), 1);
  const limitNum = Math.min(Math.max(Number(limit), 1), 50); // cap it so nobody requests 10000 rows
  const skip = (pageNum - 1) * limitNum;

  const [properties, totalCount] = await Promise.all([
    Property.find(query)
      .populate("owner", "name email")
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limitNum),
    Property.countDocuments(query),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      properties,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalCount / limitNum) || 1,
        totalResults: totalCount,
        resultsPerPage: limitNum,
      },
    })
  );
});

// GET /api/properties/featured
const getFeaturedProperties = asyncHandler(async (req, res) => {
  const properties = await Property.find({ isFeatured: true, isActive: true })
    .populate("owner", "name")
    .limit(6);

  res.status(200).json(new ApiResponse(200, properties));
});

// GET /api/properties/:id
const getPropertyById = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id).populate("owner", "name email");

  if (!property) {
    throw new ApiError(404, "Property not found");
  }

  res.status(200).json(new ApiResponse(200, property));
});

// POST /api/properties  (used by the seed/admin flow to add new listings)
const createProperty = asyncHandler(async (req, res) => {
  const property = await Property.create(req.body);
  res.status(201).json(new ApiResponse(201, property, "Property created"));
});

// PUT /api/properties/:id
const updateProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!property) {
    throw new ApiError(404, "Property not found");
  }

  res.status(200).json(new ApiResponse(200, property, "Property updated"));
});

// DELETE /api/properties/:id  (soft delete - keeps booking history intact)
const deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );

  if (!property) {
    throw new ApiError(404, "Property not found");
  }

  res.status(200).json(new ApiResponse(200, null, "Property removed from listings"));
});

module.exports = {
  getProperties,
  getFeaturedProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
};
