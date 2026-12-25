// Optional AI help for Ask Shujaa. NOT switched on: nothing on the website calls this until AI_URL is set in assets/ask.js.
// A Cloudflare Worker with a Workers AI binding named AI and a rate limit binding named LIMIT.
// The AI only chooses from the pages below. It never writes an answer, and questions are not logged or stored here.
const PAGES = {
  peer: 'Lonely, the only one, or wants to talk privately with someone who understands', group: 'Join the WhatsApp community',
  contact: 'Phone, email, book a speaker', mentor: 'Volunteer or train as a peer mentor', what: 'What haemophilia is, newly diagnosed',
  symptoms: 'Signs such as bruising or swelling', causes: 'Inheritance, carriers, pregnancy', diagnosis: 'Tests', treatment: 'Medicine, factor, cure',
  infuse: 'Injecting factor at home, fear of needles, handbook', living: 'Sport, food, travel, daily life with a blood disorder', mind: 'Sadness, worry, stress, coping',
  step: 'Lost hope, dreams, goals, courage', family: 'Parents, siblings, caregivers', marriage: 'Partners, dating, marriage', school: 'Teachers, exams, bullying, missing school',
  letter: 'Write a letter to a school or employer', work: 'Jobs, careers, bosses, interviews', rights: 'Rights, insurance, cost, delays in care', card: 'Emergency card',
  stigma: 'Myths, curses, gossip, being laughed at, blame, shame', sickle: 'Sickle cell and other blood disorders', stories: 'Watch videos', share: 'Tell own story',
  iecho: 'Training for health workers', fund: 'Donate, grants, sponsor', impact: 'Results and photos', about: 'Who Pius is',
  none: 'Off topic, or a request the site cannot help with'
};
const SITE = 'https://voicesofshujaa.or.ke';

export default {
  async fetch(request, env) {
    const headers = { 'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Headers': 'Content-Type', 'Cache-Control': 'no-store' };
    if (request.method === 'OPTIONS') return new Response(null, { headers });
    if (request.method !== 'POST' || request.headers.get('Origin') !== SITE) return new Response('Not allowed', { status: 403, headers });
    const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
    if (!success) return new Response('Too many questions', { status: 429, headers });
    let q;
    try { q = String((await request.json()).q || '').slice(0, 300).trim(); } catch { q = ''; }
    if (!q) return new Response('No question', { status: 400, headers });
    try {
      const out = await env.AI.run('@cf/cloudflare/clef-flash', {
        model: 'clef-flash', state: q,
        questions: { page: { type: 'choice', instructions: 'A visitor to a Kenyan blood disorders charity website wrote this in English, Kiswahili or Sheng. Which page helps them most?', criteria: PAGES } }
      });
      const { choice, probabilities } = out.answers.page;
      const pages = choice === 'none' ? [] : Object.keys(probabilities).filter(k => k !== 'none' && PAGES[k]).sort((a, b) => probabilities[b] - probabilities[a]).slice(0, 3);
      return Response.json({ pages }, { headers });
    } catch { return new Response('Not available', { status: 503, headers }); }
  }
};
