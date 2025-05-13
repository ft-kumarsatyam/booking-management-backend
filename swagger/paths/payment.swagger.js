export default {
  '/payment/order': {
    post: {
      tags: ['Payment'],
      summary: 'Create a payment order',
      description: 'Creates a payment order with the specified amount, currency, and booking ID for authorized users.',
      operationId: 'createPaymentOrder',
      security: [{ DirectTokenAuth: [],QueryAuth : [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['amount', 'currency', 'booking_id'],
              properties: {
                amount: {
                  type: 'number',
                  description: 'The payment amount'
                },
                currency: {
                  type: 'string',
                  description: 'The currency code for the payment (e.g., INR)'
                },
                booking_id: {
                  type: 'string',
                  description: 'Unique identifier of the booking'
                }
              }
            },
            examples: {
              paymentOrder: {
                summary: 'Create Payment Order Example',
                description: 'Example payload for creating a payment order. Note: booking_id represents the primary key "id" of the booking, where "id" is the pk key in the booking table.',
                value: {
                  amount: 500,
                  currency: 'INR',
                  booking_id: '865'
                }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Payment order created successfully',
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
                  data: {
                    type: 'object',
                    properties: {
                      order_id: {
                        type: 'string',
                        description: 'Unique identifier of the payment order'
                      },
                      amount: {
                        type: 'number',
                        description: 'The payment amount'
                      },
                      currency: {
                        type: 'string',
                        description: 'The currency code'
                      },
                      booking_id: {
                        type: 'string',
                        description: 'Unique identifier of the booking'
                      }
                    }
                  },
                  message: {
                    type: 'string',
                    description: 'Response message',
                    example: 'Payment order created'
                  },
                  error: {
                    type: 'null',
                    description: 'Error details, if any',
                    example: null
                  }
                }
              },
              example: {
                success: true,
                data: {
                  order_id: 'ORDER123',
                  amount: 500,
                  currency: 'INR',
                  booking_id: '865'
                },
                message: 'Payment order created',
                error: null
              }
            }
          }
        },
        400: {
          description: 'Bad Request - Missing or invalid parameters',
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
                  message: {
                    type: 'string',
                    example: 'Missing required parameters'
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
                  data: {
                    type: 'null',
                    example: null
                  },
                  message: {
                    type: 'string',
                    example: 'Unauthorized - Invalid or missing token'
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
                  error: {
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
  '/payment/updatePaymentStatus': {
    post: {
      tags: ['Payment'],
      summary: 'Update payment status',
      description: 'Updates the status of a payment based on payment ID and order ID for authorized users.',
      operationId: 'updatePaymentStatus',
      security: [{ DirectTokenAuth: [], QueryAuth : [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['payment_id', 'order_id'],
              properties: {
                payment_id: {
                  type: 'string',
                  description: 'Unique identifier of the payment'
                },
                order_id: {
                  type: 'string',
                  description: 'Unique identifier of the order'
                }
              }
            },
            examples: {
              updatePaymentStatus: {
                summary: 'Update Payment Status Example',
                description: 'Example payload for updating payment status',
                value: {
                  payment_id: 'pay_QjLXB8njODOUAJ',
                  order_id: 'order_QlJdJM3kTlTXj4'
                }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Payment status updated successfully',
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
                  data: {
                    type: 'object',
                    properties: {
                      payment_id: {
                        type: 'string',
                        description: 'Unique identifier of the payment'
                      },
                      order_id: {
                        type: 'string',
                        description: 'Unique identifier of the order'
                      },
                      status: {
                        type: 'string',
                        description: 'Updated status of the payment',
                        example: 'completed'
                      }
                    }
                  },
                  message: {
                    type: 'string',
                    description: 'Response message',
                    example: 'Payment status updated'
                  },
                  error: {
                    type: 'null',
                    description: 'Error details, if any',
                    example: null
                  }
                }
              },
              example: {
                success: true,
                data: {
                  payment_id: 'pay_QjLXB8njODOUAJ',
                  order_id: 'order_QlJdJM3kTlTXj4',
                  status: 'completed'
                },
                message: 'Payment status updated',
                error: null
              }
            }
          }
        },
        400: {
          description: 'Bad Request - Missing or invalid parameters',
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
                  message: {
                    type: 'string',
                    example: 'Missing required parameters'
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
                  data: {
                    type: 'null',
                    example: null
                  },
                  message: {
                    type: 'string',
                    example: 'Unauthorized - Invalid or missing token'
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
                  error: {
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
  '/payment/dismiss': {
    post: {
      tags: ['Payment'],
      summary: 'Update payment dismiss status',
      description: 'Updates the payment status to dismissed and marks the booking as dismissed for authorized users.',
      operationId: 'updateDismissStatus',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['payment_id', 'order_id'],
              properties: {
                payment_id: {
                  type: 'string',
                  description: 'Unique identifier of the payment'
                },
                order_id: {
                  type: 'string',
                  description: 'Unique identifier of the order'
                }
              }
            },
            examples: {
              updateDismissStatus: {
                summary: 'Update Payment Dismiss Status Example',
                description: 'Example payload for dismissing a payment',
                value: {
                  payment_id: 'pay_QjLXB8njODOUAJ',
                  order_id: 'order_QlJdJM3kTlTXj4'
                }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Payment status updated successfully',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  MESSAGE: {
                    type: 'string',
                    description: 'Success message',
                    example: 'Payment status updated successfully'
                  }
                }
              },
              example: {
                MESSAGE: 'Payment status updated successfully'
              }
            }
          }
        },
        400: {
          description: 'Bad Request - Payment not found or invalid parameters',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  success: {
                    type: 'boolean',
                    example: false
                  },
                  status: {
                    type: 'number',
                    example: 400
                  },
                  message: {
                    type: 'string',
                    example: 'Payment object not found'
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
                  data: {
                    type: 'null',
                    example: null
                  },
                  message: {
                    type: 'string',
                    example: 'Unauthorized - Invalid or missing token'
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
                  error: {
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
,
  '/payment/accounts': {
    post: {
      tags: ['Payment'],
      summary: 'Update payment account',
      description: 'Updates the payment account ID for authorized users.',
      operationId: 'updatePaymentAccount', 
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['account_id'],
              properties: {
                account_id: {
                  type: 'string',
                  description: 'Unique identifier of the payment account'
                }
              }
            },
            examples: {
              updateAccount: {
                summary: 'Update Payment Account Example',
                description: 'Example payload for updating payment account',
                value: {
                  account_id: 'acc_R2LQIxZh4sb172'
                }
              }
            }
          }
        }
      },
      responses: {
        201: {
          description: 'Payment account created successfully',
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
                  data: {
                    type: 'object',
                    properties: {
                      createdAt: {
                        type: 'string',
                        format: 'date-time',
                        description: 'Account creation timestamp'
                      },
                      updatedAt: {
                        type: 'string',
                        format: 'date-time',
                        description: 'Account last update timestamp'
                      },
                      id: {
                        type: 'string',
                        description: 'Account ID'
                      },
                      type: {
                        type: 'string',
                        description: 'Account type'
                      },
                      status: {
                        type: 'string',
                        description: 'Account status'
                      },
                      email: {
                        type: 'string',
                        description: 'Account email'
                      },
                      profile: {
                        type: 'object',
                        properties: {
                          category: {
                            type: ['string', 'null'],
                            description: 'Business category'
                          },
                          subcategory: {
                            type: ['string', 'null'],
                            description: 'Business subcategory'
                          },
                          addresses: {
                            type: 'array',
                            description: 'Business addresses'
                          }
                        }
                      },
                      notes: {
                        type: 'array',
                        description: 'Account notes'
                      },
                      created_at: {
                        type: 'string',
                        format: 'date-time',
                        description: 'Creation timestamp'
                      },
                      business_type: {
                        type: 'string',
                        description: 'Type of business'
                      },
                      legal_business_name: {
                        type: 'string',
                        description: 'Legal name of business'
                      },
                      customer_facing_business_name: {
                        type: 'string',
                        description: 'Business name shown to customers'
                      },
                      account_id: {
                        type: 'string',
                        description: 'Unique account identifier'
                      }
                    }
                  },
                  message: {
                    type: 'string',
                    description: 'Response message',
                    example: 'Account created successfully'
                  },
                  statusCode: {
                    type: 'number',
                    description: 'HTTP status code',
                    example: 201
                  }
                }
              },
              example: {
                success: true,
                data: {
                  createdAt: "2025-08-07T07:17:58.982Z",
                  updatedAt: "2025-08-07T07:17:58.982Z",
                  id: "acc_R2LQIxZh4sb172",
                  type: "route",
                  status: "created",
                  email: "nikhilbaisoya43@gmail.com",
                  profile: {
                    category: null,
                    subcategory: null,
                    addresses: []
                  },
                  notes: [],
                  created_at: "2025-08-07T06:24:25.000Z",
                  business_type: "private_limited",
                  legal_business_name: "testing name",
                  customer_facing_business_name: "testing name",
                  account_id: "acc_R2LQIxZh4sb172"
                },
                message: "Account created successfully",
                statusCode: 201
              }
            }
          }
        },
        409: {
          description: 'Conflict - Account ID already exists',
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
                    example: "Value 'acc_R2LQIxZh4sb172' must be unique"
                  },
                  error: {
                    type: 'object',
                    properties: {
                      name: {
                        type: 'string',
                        example: 'SequelizeUniqueConstraintError'
                      },
                      code: {
                        type: 'string',
                        example: 'ERR007'
                      },
                      details: {
                        type: 'object',
                        properties: {
                          key: {
                            type: 'string',
                            example: 'vmsb_accounts.account_id'
                          },
                          duplicateValue: {
                            type: 'string',
                            example: 'acc_R2LQIxZh4sb172'
                          }
                        }
                      }
                    }
                  },
                  statusCode: {
                    type: 'number',
                    example: 409
                  }
                }
              },
              example: {
                success: false,
                message: "Value 'acc_R2LQIxZh4sb172' must be unique",
                error: {
                  name: "SequelizeUniqueConstraintError",
                  code: "ERR007",
                  details: {
                    key: "vmsb_accounts.account_id",
                    duplicateValue: "acc_R2LQIxZh4sb172"
                  }
                },
                statusCode: 409
              }
            }
          }
        },
        400: {
          description: 'Bad Request - Missing or invalid parameters',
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
                  message: {
                    type: 'string',
                    example: 'Missing required parameters'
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
                  data: {
                    type: 'null',
                    example: null
                  },
                  message: {
                    type: 'string',
                    example: 'Unauthorized - Invalid or missing token'
                  },
                  error: {
                    type: 'null',
                    example: null
                  }
                }
              }
            }
          }
        }
      }
    }
  },
  
  '/payment/accounts/{id}': {
    put: {
      tags: ['Payment'],
      summary: 'Update payment account details',
      description: 'Updates the payment account details for authorized users.',
      operationId: 'updatePaymentAccountDetails',
      security: [{ DirectTokenAuth: [], QueryAuth: [] }],
      parameters: [{
        name: 'id',
        in: 'path',
        required: true,
        description: 'ID of the payment account to update',
        schema: {
          type: 'integer'
        }
      }],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['account_id'],
              properties: {
                account_id: {
                  type: 'string',
                  description: 'Unique identifier of the payment account'
                },
                type: {
                  type: 'string',
                  description: 'Type of the account'
                },
                status: {
                  type: 'string',
                  description: 'Status of the account'
                },
                email: {
                  type: 'string',
                  format: 'email',
                  description: 'Email associated with the account'
                },
                business_type: {
                  type: 'string',
                  description: 'Type of business'
                },
                legal_business_name: {
                  type: 'string',
                  description: 'Legal name of the business'
                },
                customer_facing_business_name: {
                  type: 'string',
                  description: 'Business name shown to customers'
                }
              }
            },
            examples: {
              updateAccount: {
                summary: 'Update Payment Account Example',
                description: 'Example payload for updating payment account details',
                value: {
                  account_id: 'acc_R2LQIxZh4sb172',
                  type: 'businesss',
                  status: 'actives',
                  email: 'examples@domain.com',
                  business_type: 'LLCs',
                  legal_business_name: 'Example Corps',
                  customer_facing_business_name: 'Example Incs'
                }
              }
            }
          }
        }

      }
    }
  }
};