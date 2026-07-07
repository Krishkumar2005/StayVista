// Just a consistent success envelope so the frontend doesn't have to guess
// the response shape from endpoint to endpoint.
class ApiResponse {
  constructor(statusCode, data, message = "Success") {
    this.statusCode = statusCode;
    this.success = statusCode < 400;
    this.message = message;
    this.data = data;
  }
}

module.exports = ApiResponse;
