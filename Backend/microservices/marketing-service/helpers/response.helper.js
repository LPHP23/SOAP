/**
 * HTTP Status Codes
 */
const httpStatus = {
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  PAYMENT_REQUIRED: 402,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  NOT_ACCEPTABLE: 406,
  REQUEST_TIMEOUT: 408,
  CONFLICT: 409,
  GONE: 410,
  PAYLOAD_TOO_LARGE: 413,
  UNSUPPORTED_MEDIA_TYPE: 415,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  NOT_IMPLEMENTED: 501,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504
};

/**
 * Response Helper class
 * Chuẩn hóa format response cho toàn bộ API
 */
class ResponseHelper {
  static success(res, data = null, message = 'Success', statusCode = httpStatus.OK) {
    return res.status(statusCode).json({
      success: true,
      statusCode,
      message,
      data
    });
  }

  static created(res, data = null, message = 'Created successfully') {
    return this.success(res, data, message, httpStatus.CREATED);
  }

  static noContent(res, message = 'No content') {
    return res.status(httpStatus.NO_CONTENT).json({
      success: true,
      statusCode: httpStatus.NO_CONTENT,
      message
    });
  }

  static error(res, message = 'Error', statusCode = httpStatus.INTERNAL_SERVER_ERROR, errors = null) {
    return res.status(statusCode).json({
      success: false,
      statusCode,
      message,
      ...(errors && { errors })
    });
  }

  static paginated(res, items, pagination, message = 'Success') {
    return res.status(httpStatus.OK).json({
      success: true,
      statusCode: httpStatus.OK,
      message,
      data: items,
      pagination
    });
  }

  static validationError(res, errors, message = 'Validation failed') {
    return res.status(httpStatus.UNPROCESSABLE_ENTITY).json({
      success: false,
      statusCode: httpStatus.UNPROCESSABLE_ENTITY,
      message,
      errors
    });
  }

  static unauthorized(res, message = 'Unauthorized') {
    return this.error(res, message, httpStatus.UNAUTHORIZED);
  }

  static forbidden(res, message = 'Forbidden') {
    return this.error(res, message, httpStatus.FORBIDDEN);
  }

  static notFound(res, message = 'Not found') {
    return this.error(res, message, httpStatus.NOT_FOUND);
  }

  static badRequest(res, message = 'Bad request', errors = null) {
    return this.error(res, message, httpStatus.BAD_REQUEST, errors);
  }

  static conflict(res, message = 'Conflict') {
    return this.error(res, message, httpStatus.CONFLICT);
  }
}

module.exports = ResponseHelper;
