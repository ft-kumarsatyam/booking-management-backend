export default {
  '/ext/countries/{id}': {
    get: {
      tags: ['External'],
      summary: 'Get country information',
      description: 'Returns country information based on ID',
      operationId: 'getCountries',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      parameters: [{
        in: 'path',
        name: 'id',
        required: true,
        schema: {
          type: 'integer',
          description: 'ID of the country'
        },
        example: 101
      }],
      responses: {
        200: {
          description: 'Successfully retrieved country information',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: true
                  },
                  data: {
                    type: 'object',
                    properties: {
                      id: {
                        type: 'integer',
                        example: 101
                      },
                      name: {
                        type: 'string',
                        example: 'India'
                      }
                    }
                  }
                }
              }
            }
          }
        },
        400: {
          description: 'Bad Request - Invalid ID',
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
                    example: 'Invalid country ID'
                  }
                }
              }
            }
          }
        },
        401: {
          $ref: '#/components/responses/UnauthorizedError'
        },
        500: {
          $ref: '#/components/responses/InternalServerError'
        }
      }
    }
  },
  '/ext/state/{id}': {
    get: {
      tags: ['External'],
      summary: 'Get state information',
      description: 'Returns state information based on country ID',
      operationId: 'getStates',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      parameters: [{
        in: 'path',
        name: 'id',
        required: true,
        schema: {
          type: 'integer',
          description: 'ID of the country'
        },
        example: 101
      }],
      responses: {
        200: {
          description: 'Successfully retrieved state information',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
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
                          example: 1
                        },
                        name: {
                          type: 'string',
                          example: 'Karnataka'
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
          description: 'Bad Request - Invalid ID',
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
                    example: 'Invalid country ID'
                  }
                }
              }
            }
          }
        },
        401: {
          $ref: '#/components/responses/UnauthorizedError'
        },
        500: {
          $ref: '#/components/responses/InternalServerError'
        }
      }
    }
  },
  '/ext/district/{id}': {
    get: {
      tags: ['External'],
      summary: 'Get district information',
      description: 'Returns district information based on state ID',
      operationId: 'getDistricts',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      parameters: [{
        in: 'path',
        name: 'id',
        required: true,
        schema: {
          type: 'integer',
          description: 'ID of the state'
        },
        example: 4016
      }],
      responses: {
        200: {
          description: 'Successfully retrieved district information',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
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
                          example: 4016
                        },
                        name: {
                          type: 'string',
                          example: 'Bangalore'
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
          description: 'Bad Request - Invalid ID',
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
                    example: 'Invalid state ID'
                  }
                }
              }
            }
          }
        },
        401: {
          $ref: '#/components/responses/UnauthorizedError'
        },
        500: {
          $ref: '#/components/responses/InternalServerError'
        }
      }
    }
  },
  '/ext/banner': {
    get: {
      tags: ['External'],
      summary: 'Get all active banners',
      description: 'Returns list of all active banners',
      operationId: 'getBanners',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      responses: {
        200: {
          description: 'Successfully retrieved banners',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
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
                          example: 1
                        },
                        title: {
                          type: 'string',
                          example: 'Welcome Banner'
                        },
                        number: {
                          type: 'integer',
                          example: 1
                        },
                        image_url: {
                          type: 'string',
                          example: 'https://example.com/banner.jpg'
                        },
                        is_active: {
                          type: 'boolean',
                          example: true
                        }
                      }
                    }
                  },
                  error: {
                    type: 'null',
                    example: null
                  }
                }
              }
            }
          }
        },
        401: {
          $ref: '#/components/responses/UnauthorizedError'
        },
        500: {
          $ref: '#/components/responses/InternalServerError'
        }
      }
    },
    post: {
      tags: ['External'],
      summary: 'Create a new banner',
      description: 'Creates a new banner entry',
      operationId: 'createBanner',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['title', 'image_url'],
              properties: {
                title: {
                  type: 'string',
                  example: 'Welcome Banner'
                },
                number: {
                  type: 'integer',
                  example: 1
                },
                image_url: {
                  type: 'string',
                  example: 'https://example.com/banner.jpg'
                },
                is_active: {
                  type: 'boolean',
                  example: true
                }
              }
            }
          }
        }
      },
      responses: {
        201: {
          description: 'Banner created successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: true
                  },
                  data: {
                    type: 'object',
                    properties: {
                      id: {
                        type: 'integer',
                        example: 1
                      },
                      title: {
                        type: 'string',
                        example: 'Welcome Banner'
                      },
                      number: {
                        type: 'integer',
                        example: 1
                      },
                      image_url: {
                        type: 'string',
                        example: 'https://example.com/banner.jpg'
                      },
                      is_active: {
                        type: 'boolean',
                        example: true
                      }
                    }
                  },
                  error: {
                    type: 'null',
                    example: null
                  }
                }
              }
            }
          }
        },
        400: {
          description: 'Bad Request - Missing required fields',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: false
                  },
                  data: {
                    type: 'null',
                    example: null
                  },
                  error: {
                    type: 'string',
                    example: 'Title and image URL are required'
                  }
                }
              }
            }
          }
        },
        401: {
          $ref: '#/components/responses/UnauthorizedError'
        },
        500: {
          $ref: '#/components/responses/InternalServerError'
        }
      }
    }
  },
  '/ext/banner/{id}': {
    put: {
      tags: ['External'],
      summary: 'Update a banner',
      description: 'Updates an existing banner',
      operationId: 'updateBanner',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      parameters: [{
        in: 'path',
        name: 'id',
        required: true,
        schema: {
          type: 'integer',
          description: 'ID of the banner'
        }
      }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: {
                  type: 'string',
                  example: 'Updated Banner'
                },
                description: {
                  type: 'string',
                  example: 'Banner description'
                },
                image_url: {
                  type: 'string',
                  example: 'https://example.com/updated-banner.jpg'
                },
                is_active: {
                  type: 'boolean',
                  example: true
                }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Banner updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: true
                  },
                  data: {
                    type: 'object',
                    properties: {
                      id: {
                        type: 'integer',
                        example: 1
                      },
                      title: {
                        type: 'string',
                        example: 'Updated Banner'
                      },
                      description: {
                        type: 'string',
                        example: 'Banner description'
                      },
                      image_url: {
                        type: 'string',
                        example: 'https://example.com/updated-banner.jpg'
                      },
                      is_active: {
                        type: 'boolean',
                        example: true
                      }
                    }
                  },
                  error: {
                    type: 'null',
                    example: null
                  }
                }
              }
            }
          }
        },
        400: {
          description: 'Bad Request - Invalid ID',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: false
                  },
                  data: {
                    type: 'null',
                    example: null
                  },
                  error: {
                    type: 'string',
                    example: 'Banner ID is required'
                  }
                }
              }
            }
          }
        },
        404: {
          description: 'Banner not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: false
                  },
                  data: {
                    type: 'null',
                    example: null
                  },
                  error: {
                    type: 'string',
                    example: 'Banner not found'
                  }
                }
              }
            }
          }
        },
        401: {
          $ref: '#/components/responses/UnauthorizedError'
        },
        500: {
          $ref: '#/components/responses/InternalServerError'
        }
      }
    },
    delete: {
      tags: ['External'],
      summary: 'Delete a banner',
      description: 'Deletes an existing banner',
      operationId: 'deleteBanner',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      parameters: [{
        in: 'path',
        name: 'id',
        required: true,
        schema: {
          type: 'integer',
          description: 'ID of the banner'
        }
      }],
      responses: {
        200: {
          description: 'Banner deleted successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: true
                  },
                  data: {
                    type: 'object',
                    properties: {
                      id: {
                        type: 'integer',
                        example: 1
                      },
                      title: {
                        type: 'string',
                        example: 'Deleted Banner'
                      },
                      image_url: {
                        type: 'string',
                        example: 'https://example.com/deleted-banner.jpg'
                      },
                      is_active: {
                        type: 'boolean',
                        example: false
                      }
                    }
                  },
                  error: {
                    type: 'null',
                    example: null
                  }
                }
              }
            }
          }
        },
        400: {
          description: 'Bad Request - Invalid ID',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: false
                  },
                  data: {
                    type: 'null',
                    example: null
                  },
                  error: {
                    type: 'string',
                    example: 'Banner ID is required'
                  }
                }
              }
            }
          }
        },
        401: {
          $ref: '#/components/responses/UnauthorizedError'
        },
        500: {
          $ref: '#/components/responses/InternalServerError'
        }
      }
    }
  }
}
