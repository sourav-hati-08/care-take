// Temporary frontend-only mock data for Booking, My Appointments, and AI Advisor previews.
// Replace with Express + MongoDB API calls in later development phases.

import { SAMPLE_SERVICES } from './services'
import { addDaysToISTDate, getTodayIST } from '../utils/format'

const BASE_SLOT_TIMES = [
  { id: '10-00', label: '10:00 AM', hour: 10, minute: 0 },
  { id: '10-30', label: '10:30 AM', hour: 10, minute: 30 },
  { id: '11-00', label: '11:00 AM', hour: 11, minute: 0 },
  { id: '11-30', label: '11:30 AM', hour: 11, minute: 30 },
  { id: '12-00', label: '12:00 PM', hour: 12, minute: 0 },
  { id: '12-30', label: '12:30 PM', hour: 12, minute: 30 },
  { id: '14-00', label: '02:00 PM', hour: 14, minute: 0 },
  { id: '14-30', label: '02:30 PM', hour: 14, minute: 30 },
  { id: '15-00', label: '03:00 PM', hour: 15, minute: 0 },
  { id: '15-30', label: '03:30 PM', hour: 15, minute: 30 },
  { id: '16-00', label: '04:00 PM', hour: 16, minute: 0 },
  { id: '16-30', label: '04:30 PM', hour: 16, minute: 30 },
  { id: '17-00', label: '05:00 PM', hour: 17, minute: 0 },
  { id: '17-30', label: '05:30 PM', hour: 17, minute: 30 },
  { id: '18-00', label: '06:00 PM', hour: 18, minute: 0 },
  { id: '18-30', label: '06:30 PM', hour: 18, minute: 30 },
]

// Generates realistic mock 30-minute slots in IST for the selected YYYY-MM-DD date.
export function getMockSlotsForDate(dateString) {
  if (!dateString) return []

  const daySeed = Number(dateString.slice(-2)) || 1
  const nowMs = Date.now()

  return BASE_SLOT_TIMES.map((slot, index) => {
    const paddedHour = String(slot.hour).padStart(2, '0')
    const paddedMinute = String(slot.minute).padStart(2, '0')
    const slotStartMs = new Date(
      `${dateString}T${paddedHour}:${paddedMinute}:00+05:30`,
    ).getTime()

    const isPast = slotStartMs <= nowMs
    // Simulate a few pre-booked slots so users can see disabled tile states.
    const isMockBooked = (index + daySeed) % 5 === 0

    return {
      id: `${dateString}-${slot.id}`,
      label: slot.label,
      available: !isPast && !isMockBooked,
      unavailableReason: isPast ? 'Past time' : isMockBooked ? 'Booked' : '',
    }
  })
}

// Initial sample appointments shown on My Appointments (preview only).
export function createInitialMockAppointments() {
  const today = getTodayIST()
  return [
    {
      id: 'appt-preview-1',
      serviceId: 'hydrating-glow-facial',
      serviceName: 'Hydrating Glow Facial',
      category: 'Skin',
      servicePrice: 1200,
      durationMinutes: 30,
      date: addDaysToISTDate(today, 2),
      timeLabel: '11:30 AM',
      status: 'booked',
    },
    {
      id: 'appt-preview-2',
      serviceId: 'classic-haircut-styling',
      serviceName: 'Classic Haircut & Styling',
      category: 'Hair',
      servicePrice: 600,
      durationMinutes: 30,
      date: addDaysToISTDate(today, 6),
      timeLabel: '04:00 PM',
      status: 'booked',
    },
    {
      id: 'appt-preview-3',
      serviceId: 'relaxing-spa-pedicure',
      serviceName: 'Relaxing Spa Pedicure',
      category: 'Nails',
      servicePrice: 750,
      durationMinutes: 30,
      date: addDaysToISTDate(today, -9),
      timeLabel: '03:00 PM',
      status: 'completed',
    },
    {
      id: 'appt-preview-4',
      serviceId: 'classic-manicure',
      serviceName: 'Classic Manicure',
      category: 'Nails',
      servicePrice: 500,
      durationMinutes: 30,
      date: addDaysToISTDate(today, -20),
      timeLabel: '05:30 PM',
      status: 'cancelled',
    },
  ]
}

// Example prompts to help customers try the AI Beauty Advisor preview quickly.
export const ADVISOR_EXAMPLE_PROMPTS = [
  {
    label: 'Wedding reception glow',
    prompt:
      'I have a family wedding reception this weekend and want fresh, glowing skin and neat event-ready styling.',
    budget: 2800,
  },
  {
    label: 'Quick office refresh',
    prompt:
      'Looking for a clean haircut and simple grooming refresh that fits into my weekday lunch break.',
    budget: 1200,
  },
  {
    label: 'Relaxing self-care day',
    prompt:
      'I feel tired after a long week and want nourishing hair care plus relaxing foot care.',
    budget: 1800,
  },
  {
    label: 'Under ₹1,000 tidy-up',
    prompt:
      'Need something simple and neat for hands or hair while staying under a tight budget.',
    budget: 900,
  },
]

const SERVICE_KEYWORDS = {
  'classic-haircut-styling': {
    keywords: ['haircut', 'cut', 'hair', 'trim', 'style', 'styling', 'office', 'refresh', 'neat', 'tidy'],
    reason:
      'Delivers a clean, versatile haircut and smooth finish suited to everyday or special outings.',
  },
  'nourishing-hair-spa': {
    keywords: ['spa', 'hair', 'dry', 'frizz', 'shine', 'scalp', 'relax', 'nourish', 'tired', 'self-care'],
    reason:
      'Targets dryness and tension with warm botanical oil massage and deep conditioning.',
  },
  'hydrating-glow-facial': {
    keywords: ['facial', 'skin', 'glow', 'wedding', 'reception', 'event', 'dry', 'hydrate', 'gentle', 'fresh'],
    reason:
      'Provides gentle hydration and a refreshed complexion without harsh steps.',
  },
  'classic-manicure': {
    keywords: ['manicure', 'nail', 'nails', 'hand', 'hands', 'polish', 'tidy', 'neat', 'office', 'clean'],
    reason:
      'Keeps nails shaped and polished for an effortless, well-groomed look.',
  },
  'relaxing-spa-pedicure': {
    keywords: ['pedicure', 'foot', 'feet', 'relax', 'self-care', 'tired', 'spa', 'nail', 'nails', 'weekend'],
    reason:
      'Relieves tired feet with a warm soak, gentle exfoliation, and hydrating finish.',
  },
  'express-makeup-brow-styling': {
    keywords: ['makeup', 'brow', 'brows', 'wedding', 'reception', 'party', 'event', 'evening', 'glam', 'festive'],
    reason:
      'Adds clean brow definition and natural event-ready makeup in a quick 30-minute session.',
  },
}

// Local simulated recommendation matcher (PREVIEW ONLY — no OpenAI call).
// Follows the real project rules: max 3 distinct services, combined price <= budget.
export function getSimulatedRecommendations({ prompt, budget }) {
  const lowerPrompt = prompt.toLowerCase()
  const numericBudget = Number(budget)

  const scored = SAMPLE_SERVICES.filter((service) => service.price <= numericBudget)
    .map((service) => {
      const meta = SERVICE_KEYWORDS[service.id] || { keywords: [], reason: '' }
      const matchCount = meta.keywords.reduce(
        (count, word) => count + (lowerPrompt.includes(word) ? 1 : 0),
        0,
      )
      return { service, matchCount, reason: meta.reason }
    })
    .sort((a, b) => {
      if (b.matchCount !== a.matchCount) return b.matchCount - a.matchCount
      return a.service.price - b.service.price
    })

  if (scored.length === 0) {
    return {
      recommendations: [],
      totalPrice: 0,
      budgetUsed: numericBudget,
      summary:
        'No sample services fit within this budget yet. Try increasing your budget or browse the full menu.',
      isPreview: true,
    }
  }

  const recommendations = []
  let totalPrice = 0

  for (const item of scored) {
    if (recommendations.length >= 3) break
    if (totalPrice + item.service.price <= numericBudget) {
      recommendations.push({
        ...item.service,
        reason: item.reason,
      })
      totalPrice += item.service.price
    }
  }

  return {
    recommendations,
    totalPrice,
    budgetUsed: numericBudget,
    summary: `Preview match selected ${recommendations.length} sample service${
      recommendations.length === 1 ? '' : 's'
    } staying within your budget.`,
    isPreview: true,
  }
}
