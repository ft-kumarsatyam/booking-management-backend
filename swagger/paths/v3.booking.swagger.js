export default {
  '/v3/checkAndGet/booking': {
    get: {
      tags: ['Booking'],
      summary: 'Get booking details',
      description: 'Retrieve booking details by booking ID for authorized users (Venue Manager).',
      operationId: 'getBookingDetails',
      parameters: [
        {
          name: 'booking_id',
          in: 'query',
          required: true,
          description: 'Unique identifier of the booking',
          schema: {
            type: 'string'
          },
          example: 'USP12212EMAPLE'
        }
      ],
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      responses: {
        200: {
          description: 'Booking details retrieved successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    description: 'Indicates if the request was successful',
                    example: true,
                  },
                  data: {
                    type: 'object',
                    properties: {
                      id: { type: 'integer', description: 'Booking ID' },
                      booking_id: { type: 'string', description: 'Unique booking identifier' },
                      venue_id: { type: 'integer', description: 'ID of the venue' },
                      slot_id: { type: 'integer', description: 'ID of the slot' },
                    },
                  },
                  message: {
                    type: 'string',
                    description: 'Response message',
                    example: 'Data found',
                  },
                  error: {
                    type: 'null',
                    description: 'Error details, if any',
                    example: null,
                  },
                },
              },
              example: {
                success: true,
                data: {
                  id: 1,
                  booking_id: 'BOOK123',
                  venue_id: 285,
                  slot_id: 10,
                },
                message: 'Data found',
                error: null,
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Data not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: false },
                  data: { type: 'null', example: null },
                  message: { type: 'string', example: 'Data not found' },
                  error: { type: 'null', example: null },
                },
              },
            },
          },
        },
        401: {
          description: 'Unauthorized - User does not have permission or not authorized for venue',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: false },
                  data: { type: 'null', example: null },
                  message: { type: 'string', example: 'unauthorized permission' },
                  error: { type: 'null', example: null },
                },
              },
            },
          },
        },
        500: {
          description: 'Server error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: false },
                  error: { type: 'string', example: 'Internal server error' },
                },
              },
            },
          },
        },
      },
    },
    post: {
      tags: ['Booking'],
      summary: 'Check and update booking',
      description: 'Check and update booking status and remark for authorized users.',
      operationId: 'checkAndUpdateBooking',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['booking_id', 'status'],
              properties: {
                booking_id: {
                  type: 'string',
                  description: 'Unique identifier of the booking'
                },
                status: {
                  type: 'string', 
                  description: 'New status of the booking'
                },
                remark: {
                  type: 'string',
                  description: 'Optional remark for the booking',
                  nullable: true
                }
              }
            },
            examples: {
              updateBooking: {
                summary: 'Update Booking Example',
                description: 'Example payload for updating a booking',
                value: {
                  booking_id: 'BOOK123',
                  status: 'Verified, Rejected',
                  remark: 'Booking confirmed by venue manager'
                }
              }
            }
          }
        }
      },
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      responses: {
        200: {
          description: 'Booking updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: true },
                  data: {
                    type: 'object',
                    properties: {
                      booking_id: { type: 'string', description: 'Unique booking identifier' },
                      booking_status: { type: 'string', description: 'Status of the booking  -- Completed -- Canceled' },
                      remark: { type: 'string', description: 'Remark for the booking', nullable: true },
                      remark_by: { type: 'integer', description: 'ID of the user who made the remark' },
                    },
                  },
                  message: { type: 'string', example: 'Access Granted !' },
                  error: { type: 'null', example: null },
                },
              },
              example: {
                success: true,
                data: {
                  booking_id: 'BOOK123',
                  booking_status: 'Confirmed',
                  remark: 'Updated via API',
                  remark_by: 270,
                },
                message: 'Access Granted !',
                error: null,
              },
            },
          },
        },
        400: {
          description: 'Bad Request - Missing required parameters or booking not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: false },
                  data: { type: 'null', example: null },
                  message: { type: 'string', example: 'Required parameters missing: booking_id' },
                  error: { type: 'null', example: null },
                },
              },
            },
          },
        },
        404: {
          description: 'Access Denied - Booking status is Failed or Inprocess',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: false },
                  data: { type: 'null', example: null },
                  message: { type: 'string', example: 'Access Denied!' },
                  error: { type: 'null', example: null },
                },
              },
            },
          },
        },
        500: {
          description: 'Server error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: { type: 'boolean', example: false },
                  error: { type: 'string', example: 'Internal server error' },
                },
              },
            },
          },
        },
      },
    },
  },
};