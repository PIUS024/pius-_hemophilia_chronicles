// Vercel Speed Insights - tracks page load performance
import { injectSpeedInsights } from '../node_modules/@vercel/speed-insights/dist/index.mjs';

injectSpeedInsights({
  debug: false
});
