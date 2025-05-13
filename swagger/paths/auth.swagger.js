export default {
  '/v3/admin/user-booking': {
    get: {
      tags: ['Auth'],
      summary: 'Get user bookings for admin',
      description: 'Returns paginated user booking information with filters',
      operationId: 'getAdminUserBookings',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      parameters: [
        {
          in: 'query',
          name: 'limit',
          schema: {
            type: 'integer',
            default: 10
          },
          description: 'Number of items per page'
        },
        {
          in: 'query',
          name: 'page',
          schema: {
            type: 'integer',
            default: 1
          },
          description: 'Page number'
        },
        {
          in: 'query',
          name: 'filter_type',
          schema: {
            type: 'string',
            enum: ['today', 'rejected', 'checkedIn']
          },
          description: 'Filter types for bookings'
        }
      ],
      responses: {
        200: {
          description: 'Successfully retrieved user bookings',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: true
                  },
                  error: {
                    type: ['string', 'null'],
                    example: null
                  },
                  message: {
                    type: 'string',
                    example: 'Data retrieved successfully'
                  },
                  totalItems: {
                    type: 'integer',
                    example: 832
                  },
                  totalPages: {
                    type: 'integer',
                    example: 832
                  },
                  currentPage: {
                    type: 'integer',
                    example: 2
                  },
                  itemsPerPage: {
                    type: 'integer',
                    example: 1
                  },
                  hasNextPage: {
                    type: 'boolean',
                    example: true
                  },
                  hasPrevPage: {
                    type: 'boolean',
                    example: true
                  },
                  data: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        id: {
                          type: 'integer',
                          example: 1786
                        },
                        booking_id: {
                          type: 'string',
                          example: 'USP1786KAPIL'
                        },
                        booking_status: {
                          type: 'string',
                          example: 'Rejected'
                        },
                        email_id: {
                          type: 'string',
                          example: 'kapil.kumar@assrm.edu.in'
                        },
                        venue_name: {
                          type: 'string',
                          example: 'CSM Sports Complex'
                        },
                        facility_name: {
                          type: 'string',
                          example: 'Cricket'
                        },
                        slot_from_time: {
                          type: 'string',
                          example: '1:00 PM'
                        },
                        slot_to_time: {
                          type: 'string',
                          example: '2:00 PM'
                        },
                        slot_from_date: {
                          type: 'string',
                          example: '2025-07-31'
                        },
                        user_name: {
                          type: 'string',
                          example: 'kapil kumar'
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        },
        401: {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: false
                  },
                  message: {
                    type: 'string',
                    example: 'Unauthorized access'
                  }
                }
              }
            }
          }
        },
        500: {
          description: 'Server error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: false
                  },
                  message: {
                    type: 'string',
                    example: 'Internal server error'
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}
