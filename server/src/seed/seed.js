// Run with: npm run seed
// Wipes the relevant collections and loads in enough sample data to actually
// demo search/filter/sort/pagination and the dashboard numbers properly.

require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Property = require("../models/Property");
const Owner = require("../models/Owner");
const Booking = require("../models/Booking");
const SiteContent = require("../models/SiteContent");
const { calculateBookingSplit } = require("../services/commissionService");

const owners = [
  { name: "Rohan Mehta", email: "rohan.mehta@example.com", phone: "9876543210" },
  { name: "Anita Sharma", email: "anita.sharma@example.com", phone: "9876500001" },
  { name: "Vikram Nair", email: "vikram.nair@example.com", phone: "9876500002" },
];

const propertyTemplates = [
  {
    name: "Sea Breeze Villa",
    description:
      "A breezy 3BHK villa right by the beach in Goa, perfect for a relaxed family getaway with private pool access.",
    images: [
      "https://images.unsplash.com/photo-1501183638710-841dd1904471",
      "https://images.unsplash.com/photo-1613977257363-707ba9348227",
    ],
    location: { city: "Goa", state: "Goa", country: "India", address: "Candolim Beach Road" },
    pricePerNight: 8500,
    rating: 4.7,
    reviewCount: 128,
    amenities: ["wifi", "pool", "parking", "ac", "kitchen"],
    propertyType: "villa",
    maxGuests: 8,
    bedrooms: 3,
    bathrooms: 3,
    isFeatured: true,
  },
  {
    name: "Hilltop Cottage Manali",
    description:
      "Cozy wooden cottage with a view of snow-capped mountains, a bonfire pit, and a wood-fired hot tub.",
    images: [
      "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8",
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233",
    ],
    location: { city: "Manali", state: "Himachal Pradesh", country: "India", address: "Old Manali" },
    pricePerNight: 4200,
    rating: 4.5,
    reviewCount: 84,
    amenities: ["wifi", "bonfire", "parking", "heater"],
    propertyType: "cottage",
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 1,
    isFeatured: true,
  },
  {
    name: "Urban Loft Bandra",
    description:
      "Stylish loft apartment in the heart of Bandra, walking distance from cafes, boutiques, and the sea link.",
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267",
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb",
    ],
    location: { city: "Mumbai", state: "Maharashtra", country: "India", address: "Bandra West" },
    pricePerNight: 6200,
    rating: 4.3,
    reviewCount: 56,
    amenities: ["wifi", "ac", "gym", "elevator"],
    propertyType: "apartment",
    maxGuests: 3,
    bedrooms: 1,
    bathrooms: 1,
    isFeatured: false,
  },
  {
    name: "Backwater Retreat Alleppey",
    description:
      "Traditional Kerala-style houseboat-adjacent stay right on the backwaters, with home-cooked meals on request.",
    images: [
      "https://images.unsplash.com/photo-1602391833977-358a52198938",
      "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9",
    ],
    location: { city: "Alleppey", state: "Kerala", country: "India", address: "Punnamada" },
    pricePerNight: 5400,
    rating: 4.8,
    reviewCount: 201,
    amenities: ["wifi", "breakfast", "boat", "ac"],
    propertyType: "resort",
    maxGuests: 6,
    bedrooms: 2,
    bathrooms: 2,
    isFeatured: true,
  },
  {
    name: "Desert Camp Jaisalmer",
    description:
      "Luxury tents at the edge of the Thar desert, with camel safaris, folk performances, and stargazing decks.",
    images: [
      "https://images.unsplash.com/photo-1509316785289-025f5b846b35",
      "https://images.unsplash.com/photo-1489493887464-892be6d1daae",
    ],
    location: { city: "Jaisalmer", state: "Rajasthan", country: "India", address: "Sam Sand Dunes" },
    pricePerNight: 7200,
    rating: 4.6,
    reviewCount: 97,
    amenities: ["wifi", "bonfire", "breakfast"],
    propertyType: "resort",
    maxGuests: 4,
    bedrooms: 2,
    bathrooms: 2,
    isFeatured: false,
  },
  {
    name: "Hillside Farmhouse Lonavala",
    description:
      "Spacious farmhouse with a private lawn, board games, and a barbecue setup - great for weekend groups.",
    images: [
      "https://images.unsplash.com/photo-1523217582562-09d0def993a6",
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994",
    ],
    location: { city: "Lonavala", state: "Maharashtra", country: "India", address: "Tungarli" },
    pricePerNight: 9800,
    rating: 4.4,
    reviewCount: 63,
    amenities: ["wifi", "pool", "parking", "bbq", "lawn"],
    propertyType: "farmhouse",
    maxGuests: 12,
    bedrooms: 4,
    bathrooms: 3,
    isFeatured: false,
  },
  {
    name: "Heritage Haveli Jaipur",
    description:
      "A restored 100-year-old haveli with hand-painted ceilings, a rooftop restaurant, and views of the old city.",
    images: [
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da",
      "https://images.unsplash.com/photo-1587474260584-136574528ed5",
    ],
    location: { city: "Jaipur", state: "Rajasthan", country: "India", address: "Johari Bazaar" },
    pricePerNight: 3600,
    rating: 4.2,
    reviewCount: 45,
    amenities: ["wifi", "breakfast", "rooftop"],
    propertyType: "house",
    maxGuests: 5,
    bedrooms: 2,
    bathrooms: 2,
    isFeatured: false,
  },
  {
    name: "Riverside Studio Rishikesh",
    description:
      "Minimal studio steps from the Ganga, ideal for a quiet yoga retreat with daily meditation sessions included.",
    images: [
      "https://images.unsplash.com/photo-1544161515-4ab6ce6db874",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d",
    ],
    location: { city: "Rishikesh", state: "Uttarakhand", country: "India", address: "Laxman Jhula" },
    pricePerNight: 2200,
    rating: 4.1,
    reviewCount: 39,
    amenities: ["wifi", "yoga", "breakfast"],
    propertyType: "apartment",
    maxGuests: 2,
    bedrooms: 1,
    bathrooms: 1,
    isFeatured: false,
  },
];

const seedContent = [
  {
    key: "hero",
    value: {
      title: "Find your next stay, without the guesswork",
      subtitle: "Handpicked homes and villas across India - book in minutes, pay only for what you use.",
      backgroundImage: "https://images.unsplash.com/photo-1566073771259-6a8506099945",
      ctaText: "Explore Stays",
      ctaLink: "/properties",
    },
  },
  {
    key: "offers",
    value: [
      {
        title: "Early Bird Discount",
        description: "Book 30 days in advance and save 15% on villas across Goa.",
        code: "EARLY15",
        validTill: "2026-12-31",
      },
      {
        title: "Weekday Getaway",
        description: "Flat 10% off on Monday-to-Thursday stays at partner farmhouses.",
        code: "WEEKDAY10",
        validTill: "2026-09-30",
      },
    ],
  },
  {
    key: "reviews",
    value: [
      {
        name: "Priya Iyer",
        rating: 5,
        comment: "The Sea Breeze Villa was even better than the photos. Booking was painless.",
        avatar: "https://i.pravatar.cc/100?img=32",
      },
      {
        name: "Arjun Kapoor",
        rating: 4,
        comment: "Great stay in Manali, host was responsive and the place was spotless.",
        avatar: "https://i.pravatar.cc/100?img=12",
      },
      {
        name: "Meera Das",
        rating: 5,
        comment: "Alleppey backwaters trip sorted end to end. Will book again for sure.",
        avatar: "https://i.pravatar.cc/100?img=45",
      },
    ],
  },
  {
    key: "faqs",
    value: [
      {
        question: "How is the booking amount calculated?",
        answer: "Your total is simply the nightly rate multiplied by the number of nights you stay - taxes if any are shown before you confirm.",
      },
      {
        question: "Can I cancel a booking after confirming it?",
        answer: "Yes, from your booking confirmation you can request a cancellation, subject to the property's individual cancellation window.",
      },
      {
        question: "How do property owners get paid?",
        answer: "Owners receive their share of every booking (after platform commission) as a settlement, which our team processes on a regular cycle.",
      },
    ],
  },
  {
    key: "footer",
    value: {
      about: "StayVista is a curated property booking platform connecting travellers with unique stays across India.",
      contactEmail: "support@stayvista.example.com",
      contactPhone: "+91 98765 43210",
      socials: {
        instagram: "https://instagram.com",
        twitter: "https://twitter.com",
        facebook: "https://facebook.com",
      },
    },
  },
];

const run = async () => {
  await connectDB();

  console.log("Clearing existing data...");
  await Promise.all([
    Property.deleteMany({}),
    Owner.deleteMany({}),
    Booking.deleteMany({}),
    SiteContent.deleteMany({}),
  ]);

  console.log("Seeding owners...");
  const createdOwners = await Owner.insertMany(owners);

  console.log("Seeding properties...");
  const propertiesWithOwners = propertyTemplates.map((prop, index) => ({
    ...prop,
    owner: createdOwners[index % createdOwners.length]._id,
  }));
  const createdProperties = await Property.insertMany(propertiesWithOwners);

  console.log("Seeding a handful of past bookings (for dashboard numbers)...");
  const sampleBookings = [];
  const guestNames = ["Karan Verma", "Simran Kaur", "Aditya Rao", "Neha Joshi", "Farhan Sheikh"];

  for (let i = 0; i < 15; i += 1) {
    const property = createdProperties[i % createdProperties.length];
    const nights = 2 + (i % 5);
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() - (i * 3 + 5));
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + nights);

    const { bookingAmount, commissionRate, platformCommission, ownerEarning } =
      calculateBookingSplit(property.pricePerNight, nights);

    sampleBookings.push({
      property: property._id,
      owner: property.owner,
      guestName: guestNames[i % guestNames.length],
      guestEmail: `${guestNames[i % guestNames.length].split(" ")[0].toLowerCase()}@example.com`,
      guestPhone: "9800000000",
      checkIn,
      checkOut,
      numberOfGuests: 2 + (i % 3),
      numberOfNights: nights,
      pricePerNight: property.pricePerNight,
      bookingAmount,
      commissionRate,
      platformCommission,
      ownerEarning,
      status: i % 6 === 0 ? "completed" : "confirmed",
      settlement: { status: i % 3 === 0 ? "settled" : "pending", settledAt: i % 3 === 0 ? new Date() : undefined },
    });
  }
  await Booking.insertMany(sampleBookings);

  console.log("Seeding homepage content...");
  await SiteContent.insertMany(seedContent);

  console.log("Seed complete! ✅");
  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
