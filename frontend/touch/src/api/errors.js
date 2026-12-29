// Converts Axios/Express errors into a consistent shape for UI display.
// Backend error shape: { message: string, errors: Array<{ field, message }> }
export function parseApiError(error, fallbackMessage = 'Something went wrong. Please try again.') {
  const response = error?.response
  const status = response?.status || 0
  const data = response?.data

  let message = fallbackMessage
  if (typeof data?.message === 'string' && data.message.trim()) {
    message = data.message
  } else if (!response) {
    message = 'Unable to reach the server. Please check that the backend is running.'
  }

  const fieldErrors = {}
  if (Array.isArray(data?.errors)) {
    for (const item of data.errors) {
      if (item?.field && item?.message && !fieldErrors[item.field]) {
        fieldErrors[item.field] = item.message
      }
    }
  }

  return { status, message, fieldErrors }
}
