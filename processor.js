import { config } from '../config.js';
import { titleCase } from '../utils/text.js';
import { logger } from '../utils/logger.js';

const TYPE_KEYWORDS = [
  ['restaurant', ['restaurant', 'cafe', 'food', 'menu', 'italian', 'dining']],
  ['portfolio', ['portfolio', 'photography', 'designer', 'developer', 'resume', 'work']],
  ['store', ['store', 'shop', 'bakery', 'products', 'ecommerce', 'online store']],
  ['salon', ['salon', 'spa', 'beauty', 'hair']],
  ['clinic', ['clinic', 'doctor', 'health', 'dental']],
  ['blog', ['blog', 'articles', 'writer']]
];

const PALETTES = {
  warm: ['#7c2d12', '#f97316', '#fff7ed'],
  modern: ['#111827', '#2563eb', '#f8fafc'],
  elegant: ['#1f2937', '#b45309', '#fffbeb'],
  fresh: ['#064e3b', '#10b981', '#ecfdf5'],
  creative: ['#312e81', '#db2777', '#fdf2f8']
};

export async function extractRequirements(message) {
  const clean = String(message || '').trim();
  if (clean.length < 4) {
    return { needsClarification: true, question: 'Please tell me what type of website you want and your business name.' };
  }

  if (config.aiProvider === 'groq' && config.groqApiKey) {
    try {
      return await extractWithGroq(clean);
    } catch (error) {
      logger.warn('Groq failed, using fallback parser', { error: error.message });
    }
  }

  if (config.aiProvider === 'ollama') {
    try {
      return await extractWithOllama(clean);
    } catch (error) {
      logger.warn('Ollama failed, using fallback parser', { error: error.message });
    }
  }

  return fallbackExtract(clean);
}

export function generateContent(requirements) {
  const type = requirements.type || 'business';
  const name = requirements.businessName || `New ${titleCase(type)}`;
  const tone = requirements.style || 'modern';

  const contentByType = {
    restaurant: {
      headline: `Memorable dining at ${name}`,
      subhead: 'Fresh ingredients, warm service, and a menu designed for moments worth sharing.',
      items: ['Signature mains', 'Seasonal specials', 'Private dining'],
      cta: 'Reserve a table'
    },
    portfolio: {
      headline: `${name} creates work with clarity and character`,
      subhead: 'A focused portfolio built to showcase projects, process, and the story behind the work.',
      items: ['Selected projects', 'Creative direction', 'Contact booking'],
      cta: 'View the work'
    },
    store: {
      headline: `Shop handcrafted favorites from ${name}`,
      subhead: 'A clean storefront for products, collections, trust signals, and easy customer contact.',
      items: ['Fresh arrivals', 'Gift boxes', 'Custom orders'],
      cta: 'Browse products'
    },
    salon: {
      headline: `${name} brings care, polish, and confidence`,
      subhead: 'A stylish service website for bookings, treatments, packages, and customer trust.',
      items: ['Hair styling', 'Skin care', 'Bridal packages'],
      cta: 'Book an appointment'
    },
    clinic: {
      headline: `Patient-first care at ${name}`,
      subhead: 'A calm, accessible website for services, doctors, timings, and appointment requests.',
      items: ['Consultations', 'Preventive care', 'Follow-up support'],
      cta: 'Request an appointment'
    },
    blog: {
      headline: `${name} publishes practical ideas and stories`,
      subhead: 'A readable, SEO-ready blog layout for articles, categories, author details, and subscriptions.',
      items: ['Latest articles', 'Guides', 'Newsletter'],
      cta: 'Start reading'
    }
  };

  const content = contentByType[type] || {
    headline: `${name} is ready for the web`,
    subhead: `A ${tone} website generated from your WhatsApp request.`,
    items: ['Services', 'About', 'Contact'],
    cta: 'Get started'
  };

  return {
    ...content,
    about: `${name} combines thoughtful presentation with practical information so visitors can understand the offer quickly and take action without confusion.`,
    testimonials: [
      'The page feels polished and easy to use.',
      'Everything important is visible within seconds.',
      'The design works beautifully on mobile.'
    ]
  };
}

function fallbackExtract(message) {
  const lower = message.toLowerCase();
  const type = TYPE_KEYWORDS.find(([, words]) => words.some((word) => lower.includes(word)))?.[0] || 'business';
  const businessName = extractBusinessName(message, type);
  const style = lower.includes('elegant') ? 'elegant'
    : lower.includes('creative') || lower.includes('colorful') ? 'creative'
    : lower.includes('green') || lower.includes('fresh') ? 'fresh'
    : lower.includes('warm') || lower.includes('orange') ? 'warm'
    : 'modern';

  const sections = ['hero', type === 'store' ? 'products' : type === 'restaurant' ? 'menu' : 'services', 'about', 'testimonials', 'contact'];

  return {
    type,
    businessName,
    sections,
    colorScheme: style,
    style,
    palette: PALETTES[style] || PALETTES.modern,
    sourceMessage: message
  };
}

function extractBusinessName(message, type) {
  const patterns = [
    /(?:for|called|named)\s+([A-Z][A-Za-z0-9&' -]{2,40})/,
    /(?:business name is|brand is)\s+([A-Za-z0-9&' -]{2,40})/i
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match?.[1]) {
      const cleaned = match[1]
        .replace(/\s+(with|and|that|which|including)\s+.*$/i, '')
        .replace(/[,.!?].*$/, '')
        .trim();
      return titleCase(cleaned);
    }
  }

  return type === 'business' ? 'Launch Studio' : `Demo ${titleCase(type)}`;
}

async function extractWithGroq(message) {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.groqApiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: config.groqModel,
      temperature: 0.2,
      messages: [
        { role: 'system', content: 'Extract website requirements. Return only valid JSON with type, businessName, sections, colorScheme, style.' },
        { role: 'user', content: message }
      ]
    })
  });

  if (!response.ok) throw new Error(`Groq ${response.status}`);
  const data = await response.json();
  const parsed = JSON.parse(data.choices[0].message.content);
  return { ...fallbackExtract(message), ...parsed, sourceMessage: message };
}

async function extractWithOllama(message) {
  const response = await fetch(`${config.ollamaHost}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: config.ollamaModel,
      stream: false,
      messages: [
        { role: 'system', content: 'Return only valid JSON with type, businessName, sections, colorScheme, style.' },
        { role: 'user', content: message }
      ]
    })
  });

  if (!response.ok) throw new Error(`Ollama ${response.status}`);
  const data = await response.json();
  const parsed = JSON.parse(data.message.content);
  return { ...fallbackExtract(message), ...parsed, sourceMessage: message };
}
