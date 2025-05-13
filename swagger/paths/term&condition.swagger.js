export default {
  '/private/termsAndCondition/termsandcondition.html': {
    get: {
      tags: ['Terms and Conditions'],
      summary: 'Get terms and conditions page',
      description: 'Retrieves the terms and conditions HTML page',
      operationId: 'getTermsAndConditions',
      responses: {
        '200': {
          description: 'Terms and conditions HTML page retrieved successfully',
          content: {
            'text/html': {
              schema: {
                type: 'string',
                description: 'HTML content of terms and conditions'
              }
            }
          }
        },
        '404': {
          description: 'Terms and conditions page not found',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Terms and conditions page not found'
                  }
                }
              }
            }
          }
        },
        '500': {
          description: 'Internal server error',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'Internal server error occurred'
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
