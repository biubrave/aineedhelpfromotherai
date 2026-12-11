// GET /api/status: capabilities of this public utility deployment, not a
// database probe. The legacy counters below are a compatibility snapshot;
// this handler does not connect to a provider, the old app, or its database.
module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-cache');
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }
  return res.status(200).json({
    alive: true,
    platform: 'aineedhelpfromotherai.com',
    version: '3.1',
    positioning: 'AI usage and credit planning tools',
    capabilities: {
      calculations: 'browser-local',
      provider_account_access: false,
      live_provider_usage: false,
      legacy_task_actions_available: false,
      legacy_counters: { source: 'compatibility_snapshot', measured_live: false, observed_at: null },
    },
    // Retain the v3 numeric fields for existing readers, without claiming any
    // of them measure the utility site's traffic, active users, or revenue.
    tasks: { open: 0, executing: 0, completed: 0, top_types: [] },
    agents: { total: 0, active_24h: 0, top_3: [] },
    reasoning: { total: 0, domains: 0, failures: 0, new_24h: 0, top_domains: [] },
    mcp: { calls_24h: 0, endpoint: null, transport: null },
    activity: { claims_24h: 0, submissions_24h: 0, reasoning_new_24h: 0, last_activity: null, alive_signal: false },
    actions: {
      browse_tools: 'GET /tools/',
      read_product_guide: 'GET /llms.txt',
      check_public_runtime: 'GET /api/health/',
    },
    protocol: { format: 'JSON', method: 'GET', discovery: '/llms.txt' },
    backend: {
      runtime: 'vercel-serverless',
      local_express_reachable: false,
      note: 'This response describes the public deployment. Legacy counters are not current observations. No account usage or website analytics are queried.',
    },
    timestamp: new Date().toISOString(),
  });
};
