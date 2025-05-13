export default {
  '/v2/getallslots': {
    get: {
      tags: ['Slots'],
      summary: 'Get child slots by master slot ID',
      description: 'Fetches paginated slot details for a given master slot ID with optional filters',
      operationId: 'getChildSlots',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      parameters: [
        {
          in: 'query',
          name: 'cluster_id',
          schema: {
            type: 'integer'
          },
          description: 'Filter by cluster ID'
        },
        {
          in: 'query',
          name: 'venue_id',
          schema: {
            type: 'integer'
          },
          description: 'Filter by venue ID'
        },
        {
          in: 'query',
          name: 'sports_id',
          schema: {
            type: 'integer'
          },
          description: 'Filter by sports ID'
        },
        {
          in: 'query',
          name: 'zone_id',
          schema: {
            type: 'integer'
          },
          description: 'Filter by zone ID'
        },
        {
          in: 'query',
          name: 'slot_status',
          schema: {
            type: 'integer',
            enum: [0, 1],
            example: 1
          },
          description: 'Filter by slot status'
        },
        {
          in: 'query',
          name: 'page',
          schema: {
            type: 'integer',
            default: 1
          },
          description: 'Page number for pagination'
        },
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
          name: 'show_future_slots_only',
          schema: {
            type: 'boolean',
            default: false
          },
          description: 'Only return slots in the future'
        }
      ],
      responses: {
        200: {
          description: 'Successfully retrieved slots'
          // schema intentionally not added (as per your request)
        },
        401: {
          description: 'Unauthorized'
        },
        500: {
          description: 'Server error'
        }
      }
    }
  },
  '/v2/getallslots/{id}': {
    get: {
      tags: ['Slots'],
      summary: 'Get child slots by master slot ID',
      description: 'Fetches paginated slot details for a given master slot ID with optional filters',
      operationId: 'getChildSlots',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      parameters: [
        {
          in: 'path',
          name: 'id',
          required: true,
          schema: {
            type: 'integer'
          },
          description: 'Master slot ID'
        },
        {
          in: 'query',
          name: 'start_time',
          schema: {
            type: 'string',
            example: '07:00 AM'
          },
          description: 'Filter slots starting from this time'
        },
        {
          in: 'query',
          name: 'end_time',
          schema: {
            type: 'string',
            example: '12:00 PM'
          },
          description: 'Filter slots ending before this time'
        },
        {
          in: 'query',
          name: 'zone_id',
          schema: {
            type: 'integer'
          },
          description: 'Filter by zone ID'
        },
        {
          in: 'query',
          name: 'slot_status',
          schema: {
            type: 'integer',
            enum: [0, 1],
            example: 1
          },
          description: 'Filter by slot status'
        },
        {
          in: 'query',
          name: 'page',
          schema: {
            type: 'integer',
            default: 1
          },
          description: 'Page number for pagination'
        },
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
          name: 'show_future_slots_only',
          schema: {
            type: 'boolean',
            default: false
          },
          description: 'Only return slots in the future'
        }
      ],
      responses: {
        200: {
          description: 'Successfully retrieved slots'
          // schema intentionally not added (as per your request)
        },
        401: {
          description: 'Unauthorized'
        },
        500: {
          description: 'Server error'
        }
      }
    }
  },
  '/v2/updateslotstatus': {
    post: {
      tags: ['Slots'],
      summary: 'Update slot status',
      description: 'Updates the status of one or more slots based on slot category (master or child)',
      operationId: 'updateSlotStatus',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['slotIds', 'slot_category', 'slot_status'],
              properties: {
                slotIds: {
                  type: 'array',
                  items: {
                    type: 'string'
                  },
                  description: 'Array of slot IDs to update',
                  example: ["2148", "2147"]
                },
                slot_category: {
                  type: 'string',
                  enum: ['child', 'master'],
                  description: 'Category of the slots to update',
                  example: 'child'
                },
                slot_status: {
                  type: 'integer',
                  enum: [0, 1],
                  description: 'New status for the slots (0 = inactive, 1 = active)',
                  example: 0
                }
              }
            },
            examples: {
              updateChildSlots: {
                summary: 'Update child slots to inactive',
                value: {
                  slotIds: ["2148", "2147"],
                  slot_category: "child",
                  slot_status: 0
                }
              },
              updateMasterSlot: {
                summary: 'Update master slot to active',
                value: {
                  slotIds: ["107"],
                  slot_category: "master",
                  slot_status: 1
                }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Successfully updated slot status'
          // schema intentionally not added (as per your request)
        },
        400: {
          description: 'Bad request - invalid input parameters'
        },
        401: {
          description: 'Unauthorized'
        },
        404: {
          description: 'Slot(s) not found'
        },
        500: {
          description: 'Server error'
        }
      }
    }
  },
  '/editSlots/{id}': {
    patch: {
      tags: ['Slots'],
      summary: 'Edit master slot details',
      description: 'Updates the details of a master slot including capacity, time, price, and subscription plans.',
      operationId: 'editSlots',
      security: [{ DirectTokenAuth: [] }],
      parameters: [
        {
          in: 'path',
          name: 'id',
          required: true,
          schema: {
            type: 'integer',
            example: 149
          },
          description: 'Master slot ID to update'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                subscriptionPlans: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: ['integer', 'null'], example: null },
                      duration_months: { type: 'integer', example: 5 },
                      price: { type: 'number', example: 1200 }
                    }
                  }
                },
                slot_capacity: { type: 'integer', example: 8 },
                price: { type: 'number', example: 150 }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Slot updated successfully'
        },
        400: {
          description: 'Invalid input or validation failed'
        },
        401: {
          description: 'Unauthorized'
        },
        404: {
          description: 'Slot not found'
        },
        500: {
          description: 'Server error'
        }
      }
    }
  },
  '/editchildslots/{id}': {
    patch: {
      tags: ['Slots'],
      summary: 'Edit child slot capacity',
      description: 'Updates the capacity of a specific child slot by its ID.',
      operationId: 'editChildSlot',
      security: [{ DirectTokenAuth: [] }],
      parameters: [
        {
          in: 'path',
          name: 'id',
          required: true,
          schema: {
            type: 'integer',
            example: 2279
          },
          description: 'Child slot ID to update'
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                capacity: {
                  type: 'integer',
                  example: 4
                }
              },
              required: ['capacity']
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Capacity updated successfully'
        },
        400: {
          description: 'Invalid input or capacity constraint failed'
        },
        401: {
          description: 'Unauthorized'
        },
        404: {
          description: 'Slot not found'
        },
        500: {
          description: 'Server error'
        }
      }
    }
  },
}
