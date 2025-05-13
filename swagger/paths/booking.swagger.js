export default {
  '/venue/getslots/pendingcount': {
    get: {
      tags: ['Booking'],
      summary: 'Get slot booking capacity and availability',
      description: 'Returns the total capacity and availability information for a specific slot',
      operationId: 'getSlotCapacityInfo',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      parameters: [{
        in: 'query',
        name: 'slot_id',
        required: true,
        schema: {
          type: 'integer',
          description: 'ID of the booking slot'
        },
        example: 45482
      }],
      responses: {
        200: {
          description: 'Successfully retrieved slot capacity information',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    description: 'Indicates if the request was successful',
                    example: true
                  },
                  slot_id: {
                    type: 'integer',
                    description: 'ID of the queried slot',
                    example: 45482
                  },
                  total_capacity: {
                    type: 'integer',
                    description: 'Total capacity of the slot',
                    example: 10
                  },
                  booked: {
                    type: 'integer',
                    description: 'Number of bookings made for the slot',
                    example: 0
                  },
                  remaining: {
                    type: 'integer',
                    description: 'Remaining available capacity',
                    example: 10
                  }
                }
              }
            }
          }
        },
        400: {
          description: 'Bad Request - Missing or invalid slot_id',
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
                    example: 'Invalid or missing slot_id parameter'
                  }
                }
              }
            }
          }
        },
        401: {
          description: 'Unauthorized - Invalid or missing authentication token',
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
                    example: 'Unauthorized - Invalid or missing token'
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
  },
  '/venue': {
    get: {
      tags: ['Venue'],
      summary: 'Get venue listings with filters',
      description: 'Returns paginated venue listings based on provided filters',
      operationId: 'getVenueListings',
      parameters: [
        {
          in: 'query',
          name: 'slot_date',
          schema: {
            type: 'string',
            format: 'date',
          },
          description: 'Filter venues by slot date'
        },
        {
          in: 'query',
          name: 'sport_id',
          schema: {
            type: 'integer'
          },
          description: 'Filter venues by sport ID'
        },
        {
          in: 'query',
          name: 'facility_id',
          schema: {
            type: 'integer'
          },
          description: 'Filter venues by facility ID'
        },
        {
          in: 'query',
          name: 'venueId',
          schema: {
            type: 'integer'
          },
          description: 'Filter by specific venue ID'
        },
        {
          in: 'query',
          name: 'search_venue',
          schema: {
            type: 'string'
          },
          description: 'Search venues by name'
        },
        {
          in: 'query',
          name: 'only_available_slots',
          schema: {
            type: 'boolean'
          },
          description: 'Filter to show only venues with available slots'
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
        }
      ],
      responses: {
        200: {
          description: 'Successfully retrieved venue listings',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  totalItems: {
                    type: 'integer',
                    description: 'Total number of items',
                    example: 130
                  },
                  totalPages: {
                    type: 'integer',
                    description: 'Total number of pages',
                    example: 130
                  },
                  currentPage: {
                    type: 'integer',
                    description: 'Current page number',
                    example: 1
                  },
                  itemsPerPage: {
                    type: 'integer',
                    description: 'Number of items per page',
                    example: 1
                  },
                  sports_list: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        id: {
                          type: 'integer',
                          example: 76
                        },
                        name: {
                          type: 'string',
                          example: 'Ice Skating'
                        }
                      }
                    }
                  },
                  data: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        id: {
                          type: 'integer',
                          example: 376
                        },
                        venue_code: {
                          type: 'string',
                          example: 'HK787878'
                        },
                        venue_name: {
                          type: 'string',
                          example: 'Booking Testing'
                        },
                        geofencing_type: {
                          type: 'string',
                          example: 'Polygon'
                        },
                        coordinates: {
                          type: 'null',
                          example: null
                        },
                        venue_description: {
                          type: 'null',
                          example: null
                        },
                        image_url: {
                          type: 'null',
                          example: null
                        },
                        venue_capacity: {
                          type: 'null',
                          example: null
                        },
                        venue_radius: {
                          type: 'null',
                          example: null
                        },
                        venue_gallery_url: {
                          type: 'null',
                          example: null
                        },
                        venue_address: {
                          type: 'string',
                          example: 'Saket,delhi'
                        },
                        venue_rating: {
                          type: 'null',
                          example: null
                        },
                        supervisor_name: {
                          type: 'string',
                          example: 'NNNN'
                        },
                        supervisor_contact: {
                          type: 'null',
                          example: null
                        },
                        supervisor_email: {
                          type: 'null',
                          example: null
                        },
                        supervisor_id: {
                          type: 'null',
                          example: null
                        },
                        cluster_id: {
                          type: 'integer',
                          example: 298
                        },
                        created_by: {
                          type: 'integer',
                          example: 1
                        },
                        assigned_to: {
                          type: 'integer',
                          example: 669
                        },
                        is_deleted: {
                          type: 'integer',
                          example: 0
                        },
                        created_at: {
                          type: 'string',
                          format: 'date-time',
                          example: '2025-07-01T07:02:17.000Z'
                        },
                        updated_at: {
                          type: 'string',
                          format: 'date-time',
                          example: '2025-07-31T06:40:40.000Z'
                        },
                        venue_status: {
                          type: 'integer',
                          example: 1
                        },
                        slots: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              id: {
                                type: 'integer',
                                example: 46429
                              },
                              sport_id: {
                                type: 'integer',
                                example: 6
                              },
                              cluster_id: {
                                type: 'integer',
                                example: 298
                              },
                              total_slot: {
                                type: 'integer',
                                example: 2
                              },
                              facility_id: {
                                type: 'integer',
                                example: 370
                              },
                              slot_status: {
                                type: 'integer',
                                example: 1
                              },
                              slot_to_date: {
                                type: 'string',
                                example: '2025-08-05'
                              },
                              slot_to_time: {
                                type: 'string',
                                example: '5:00 PM'
                              },
                              slot_from_date: {
                                type: 'string',
                                example: '2025-08-05'
                              },
                              slot_from_time: {
                                type: 'string',
                                example: '3:45 PM'
                              },
                              slot_duration_time: {
                                type: 'integer',
                                example: 75
                              },
                              slot_duration_time_type: {
                                type: 'null',
                                example: null
                              }
                            }
                          }
                        },
                        facilities_amenities: {
                          type: 'array',
                          items: {
                            type: 'string'
                          },
                          example: ['YIUIUI', 'FGHFGHFJ', 'NBMBMNBM', 'JKHKJ', 'YTUYT', 'XCVCXSVC']
                        },
                        zones: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              id: {
                                type: 'integer',
                                example: 506
                              },
                              code: {
                                type: 'string',
                                example: 'uio69879'
                              },
                              name: {
                                type: 'string',
                                example: 'zone1'
                              }
                            }
                          }
                        },
                        sport_zone: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              sport_id: {
                                type: 'string',
                                example: '6'
                              },
                              zones: {
                                type: 'array',
                                items: {
                                  type: 'object',
                                  properties: {
                                    id: {
                                      type: 'integer',
                                      example: 507
                                    },
                                    code: {
                                      type: 'string',
                                      example: 'YIUYI9009'
                                    },
                                    name: {
                                      type: 'string',
                                      example: 'ZONE2'
                                    }
                                  }
                                }
                              }
                            }
                          }
                        },
                        sport_objects: {
                          type: 'array',
                          items: {
                            type: 'object',
                            properties: {
                              id: {
                                type: 'integer',
                                example: 76
                              },
                              name: {
                                type: 'string',
                                example: 'Ice Skating'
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
          }
        },
        400: {
          description: 'Bad Request - Invalid parameters',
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
                    example: 'Invalid parameters provided'
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  '/venue/{id}': {
    get: {
      tags: ['Venue'],
      summary: 'Get venue details by ID',
      description: 'Returns detailed information about a specific venue',
      operationId: 'getVenueById',
      parameters: [
        {
          in: 'path',
          name: 'id',
          required: true,
          schema: {
            type: 'integer'
          },
          description: 'ID of the venue to retrieve'
        }
      ],
      responses: {
        200: {
          description: 'Successfully retrieved venue listings',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {}
              }
            }
          }
        },
        success: {
          type: 'boolean',
          example: false
        },
        data: {
          type: 'object',
          items: {
            type: 'object',
            properties: {
              id: {
                type: 'integer',
                example: 376
              },
              venue_code: {
                type: 'string',
                example: 'HK787878'
              },
              venue_name: {
                type: 'string',
                example: 'Booking Testing'
              },
              geofencing_type: {
                type: 'string',
                example: 'Polygon'
              },
              coordinates: {
                type: 'null',
                example: null
              },
              venue_description: {
                type: 'null',
                example: null
              },
              image_url: {
                type: 'null',
                example: null
              },
              venue_capacity: {
                type: 'null',
                example: null
              },
              venue_radius: {
                type: 'null',
                example: null
              },
              venue_gallery_url: {
                type: 'null',
                example: null
              },
              venue_address: {
                type: 'string',
                example: 'Saket,delhi'
              },
              venue_rating: {
                type: 'null',
                example: null
              },
              supervisor_name: {
                type: 'null',
                example: null
              },
              supervisor_contact: {
                type: 'null',
                example: null
              },
              supervisor_email: {
                type: 'null',
                example: null
              },
              supervisor_id: {
                type: 'null',
                example: null
              },
              cluster_id: {
                type: 'integer',
                example: 298
              },
              created_by: {
                type: 'integer',
                example: 1
              },
              assigned_to: {
                type: 'integer',
                example: 290
              },
              is_deleted: {
                type: 'integer',
                example: 0
              },
              created_at: {
                type: 'string',
                format: 'date-time',
                example: '2025-07-01T07:02:17.000Z'
              },
              updated_at: {
                type: 'string',
                format: 'date-time',
                example: '2025-07-01T09:59:38.000Z'
              },
              venue_status: {
                type: 'integer',
                example: 1
              },
              slots: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: {
                      type: 'integer',
                      example: 45137
                    },
                    sport_id: {
                      type: 'integer',
                      example: 6
                    },
                    cluster_id: {
                      type: 'integer',
                      example: 298
                    },
                    total_slot: {
                      type: 'integer',
                      example: 4
                    },
                    facility_id: {
                      type: 'integer',
                      example: 370
                    },
                    slot_status: {
                      type: 'integer',
                      example: 1
                    },
                    slot_to_date: {
                      type: 'string',
                      example: '2025-07-11'
                    },
                    slot_to_time: {
                      type: 'string',
                      example: '1:45 PM'
                    },
                    slot_from_date: {
                      type: 'string',
                      example: '2025-07-11'
                    },
                    slot_from_time: {
                      type: 'string',
                      example: '1:30 PM'
                    },
                    slot_duration_time: {
                      type: 'integer',
                      example: 15
                    },
                    slot_duration_time_type: {
                      type: 'null',
                      example: null
                    }
                  }
                }
              },
              facilities_amenities: {
                type: 'array',
                items: {
                  type: 'string'
                },
                example: ['YIUIUI', 'FGHFGHFJ', 'NBMBMNBM']
              },
              zones: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: {
                      type: 'integer',
                      example: 506
                    },
                    code: {
                      type: 'string',
                      example: 'uio69879'
                    },
                    name: {
                      type: 'string',
                      example: 'zone1'
                    }
                  }
                }
              },
              sport_zone: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    sport_id: {
                      type: 'string',
                      example: '6'
                    },
                    zones: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          id: {
                            type: 'integer',
                            example: 506
                          },
                          code: {
                            type: 'string',
                            example: 'uio69879'
                          },
                          name: {
                            type: 'string',
                            example: 'zone1'
                          }
                        }
                      }
                    }
                  }
                }
              },
              sport_objects: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: {
                      type: 'integer',
                      example: 6
                    },
                    name: {
                      type: 'string',
                      example: 'Badminton'
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  '/venue/getslots': {
    get: {
      tags: ['Venue'],
      summary: 'Get venue slots',
      description: 'Returns available slots for a specific venue, sport, date and zone',
      operationId: 'getVenueSlots',
      parameters: [
        {
          in: 'query',
          name: 'venue_id',
          required: true,
          schema: {
            type: 'integer'
          },
          description: 'ID of the venue',
          example: 2
        },
        {
          in: 'query',
          name: 'sport_id',
          required: true,
          schema: {
            type: 'integer'
          },
          description: 'ID of the sport',
          example: 76
        },
        {
          in: 'query',
          name: 'slot_date',
          required: true,
          schema: {
            type: 'string',
            format: 'date'
          },
          description: 'Date for which slots are requested',
          example: '2025-07-17'
        },
        {
          in: 'query',
          name: 'zone_id',
          required: true,
          schema: {
            type: 'integer'
          },
          description: 'ID of the zone',
          example: 2
        }
      ],
      responses: {
        200: {
          description: 'Successfully retrieved venue slots',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: true
                  },
                  message: {
                    type: 'string',
                    example: 'Slots fetched successfully'
                  },
                  data: {
                    type: 'object',
                    properties: {
                      venue_id: {
                        type: 'integer',
                        example: 287
                      },
                      total_slots: {
                        type: 'integer',
                        example: 207
                      },
                      slots: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            id: {
                              type: 'integer',
                              example: 39245
                            },
                            ammount: {
                              type: 'string',
                              example: '400'
                            },
                            sport_id: {
                              type: 'integer',
                              example: 76
                            },
                            cluster_id: {
                              type: 'integer',
                              example: 225
                            },
                            total_slot: {
                              type: 'integer',
                              example: 100
                            },
                            facility_id: {
                              type: 'integer',
                              example: 260
                            },
                            slot_status: {
                              type: 'integer',
                              example: 1
                            },
                            slot_to_date: {
                              type: 'string',
                              example: '2025-07-17'
                            },
                            slot_to_time: {
                              type: 'string',
                              example: '05:00 PM'
                            },
                            slot_from_date: {
                              type: 'string',
                              example: '2025-07-17'
                            },
                            slot_from_time: {
                              type: 'string',
                              example: '04:00 PM'
                            },
                            slot_duration_time: {
                              type: 'integer',
                              example: 1
                            },
                            slot_duration_time_type: {
                              type: 'string',
                              nullable: true,
                              example: null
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
        },
        400: {
          description: 'Bad Request - Invalid parameters',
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
                    example: 'Invalid parameters provided'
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
  },
  '/booking': {
    post: {
      tags: ['Booking'],
      summary: 'Create a new venue booking',
      description: 'Creates a new booking for a venue slot',
      operationId: 'createVenueBooking',
      security: [{ DirectTokenAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['sport_id', 'venue_id', 'slot_id', 'payment_plateform_type'],
              properties: {
                sport_id: {
                  type: 'string',
                  description: 'ID of the sport',
                  example: '53'
                },
                venue_id: {
                  type: 'integer',
                  description: 'ID of the venue',
                  example: 379
                },
                slot_id: {
                  type: 'integer',
                  description: 'ID of the booking slot',
                  example: 49032
                },
                payment_plateform_type: {
                  type: 'string',
                  description: 'Payment platform type',
                  enum: ['pay_online'],
                  example: 'pay_online'
                }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Booking created successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: true
                  },
                  message: {
                    type: 'string',
                    example: 'Booking created successfully'
                  },
                  booking_id: {
                    type: 'integer',
                    example: 12345
                  }
                }
              }
            }
          }
        },
        400: {
          description: 'Bad Request - Invalid input parameters',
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
                    example: 'Invalid input parameters'
                  }
                }
              }
            }
          }
        },
        401: {
          description: 'Unauthorized - Invalid or missing token',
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
        409: {
          description: 'Conflict - Slot already booked',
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
                    example: 'Slot is already booked'
                  }
                }
              }
            }
          }
        },
        500: {
          description: 'Internal Server Error',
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
