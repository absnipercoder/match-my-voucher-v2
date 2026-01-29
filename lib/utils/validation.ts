// Validation utilities for Housing Profile form

export interface ValidationError {
  field: string
  message: string
}

export interface ValidationResult {
  isValid: boolean
  errors: ValidationError[]
}

export interface FormState {
  firstName: string
  lastInitial: string
  email: string
  phone: string
  voucherType: string
  voucherStatus: string
  monthlyVoucherAmount: string
  bedroomSize: string
  householdSize: string
  moveInWindow: string
  movingReasons: string[]
  aboutYourself: string
  zipCodes: string[]
  hasPets: string
  petType: string
  isServiceAnimal: string
  hasServiceDocumentation: string
  accommodation: string
  agentAssignment: string
  visibilityOn: boolean
  consent: boolean
  certifyAccuracy: boolean
  certifyNotApplication: boolean
}

/**
 * Validates the entire housing profile form
 */
export const validateHousingProfile = (form: FormState): ValidationResult => {
  const errors: ValidationError[] = []

  // Required text fields
  if (!form.firstName.trim()) {
    errors.push({ field: 'firstName', message: 'First name is required' })
  }
  
  if (!form.lastInitial.trim()) {
    errors.push({ field: 'lastInitial', message: 'Last name is required' })
  }

  // Email validation
  if (!form.email.trim()) {
    errors.push({ field: 'email', message: 'Email is required' })
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.push({ field: 'email', message: 'Please enter a valid email address' })
  }

  // Phone validation
  if (!form.phone.trim()) {
    errors.push({ field: 'phone', message: 'Phone number is required' })
  } else {
    const digitsOnly = form.phone.replace(/\D/g, '')
    if (digitsOnly.length < 10) {
      errors.push({ field: 'phone', message: 'Please enter a valid phone number (at least 10 digits)' })
    }
  }

  // Voucher fields
  if (!form.voucherType) {
    errors.push({ field: 'voucherType', message: 'Voucher type is required' })
  }

  if (!form.voucherStatus) {
    errors.push({ field: 'voucherStatus', message: 'Voucher status is required' })
  }

  if (!form.monthlyVoucherAmount || parseFloat(form.monthlyVoucherAmount) <= 0) {
    errors.push({ field: 'monthlyVoucherAmount', message: 'Valid voucher amount is required' })
  }

  // Household fields
  if (!form.bedroomSize) {
    errors.push({ field: 'bedroomSize', message: 'Bedroom size is required' })
  }

  if (!form.householdSize || parseInt(form.householdSize) <= 0) {
    errors.push({ field: 'householdSize', message: 'Valid household size is required' })
  }

  if (!form.moveInWindow) {
    errors.push({ field: 'moveInWindow', message: 'Move-in window is required' })
  }

  // Zip codes
  if (form.zipCodes.length === 0) {
    errors.push({ field: 'zipCodes', message: 'At least one zip code is required' })
  }

  // Certifications
  if (!form.consent) {
    errors.push({ field: 'consent', message: 'You must consent to share your profile' })
  }

  if (!form.certifyAccuracy) {
    errors.push({ field: 'certifyAccuracy', message: 'You must certify information accuracy' })
  }

  if (!form.certifyNotApplication) {
    errors.push({ field: 'certifyNotApplication', message: 'You must acknowledge this is not a formal application' })
  }

  // Agent Assignment
  if (!form.agentAssignment?.trim()) {
    errors.push({ field: 'agentAssignment', message: 'Please select an agent support option or search for your agent' })
  }

  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Validates a single field
 */
export const validateField = (fieldName: keyof FormState, value: any, form?: FormState): string | null => {
  switch (fieldName) {
    case 'firstName':
      return !value.trim() ? 'First name is required' : null
    
    case 'lastInitial':
      return !value.trim() ? 'Last name is required' : null
    
    case 'email':
      if (!value.trim()) return 'Email is required'
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address'
      return null
    
    case 'phone':
      if (!value.trim()) return 'Phone number is required'
      const digitsOnly = value.replace(/\D/g, '')
      if (digitsOnly.length < 10) return 'Please enter a valid phone number (at least 10 digits)'
      return null
    
    case 'voucherType':
      return !value ? 'Voucher type is required' : null
    
    case 'voucherStatus':
      return !value ? 'Voucher status is required' : null
    
    case 'monthlyVoucherAmount':
      if (!value || parseFloat(value) <= 0) return 'Valid voucher amount is required'
      return null
    
    case 'bedroomSize':
      return !value ? 'Bedroom size is required' : null
    
    case 'householdSize':
      if (!value || parseInt(value) <= 0) return 'Valid household size is required'
      return null
    
    case 'moveInWindow':
      return !value ? 'Move-in window is required' : null
    
    case 'zipCodes':
      return Array.isArray(value) && value.length === 0 ? 'At least one zip code is required' : null
    
    case 'consent':
      return !value ? 'You must consent to share your profile' : null
    
    case 'certifyAccuracy':
      return !value ? 'You must certify information accuracy' : null
    
    case 'certifyNotApplication':
      return !value ? 'You must acknowledge this is not a formal application' : null
    
    default:
      return null
  }
}

/**
 * Format phone number for display
 */
export const formatPhoneNumber = (value: string): string => {
  const digitsOnly = value.replace(/\D/g, '')
  
  if (digitsOnly.length <= 3) {
    return digitsOnly
  } else if (digitsOnly.length <= 6) {
    return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3)}`
  } else if (digitsOnly.length <= 10) {
    return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`
  } else {
    return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6, 10)}`
  }
}

/**
 * Validate zip code format
 */
export const isValidZipCode = (zipCode: string): boolean => {
  return /^\d{5}$/.test(zipCode)
}
