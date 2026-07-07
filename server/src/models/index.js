// This file's only job is to make sure every Mongoose model gets registered
// exactly once, as soon as the app boots - regardless of which route/controller
// happens to need it first.
require("./Owner");
require("./Property");
require("./Booking");
require("./SiteContent");