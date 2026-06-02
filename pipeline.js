import { extractRequirements, generateContent } from './ai/processor.js';
import { generateWebsite } from './generator/builder.js';
import { deployWebsite } from './deployment/deployer.js';
import { logger } from './utils/logger.js';

export async function runWebsitePipeline(message, user = 'demo-user') {
  logger.info('Processing message', { user, message });
  const requirements = await extractRequirements(message);

  if (requirements.needsClarification) {
    return {
      ok: false,
      status: 'needs_clarification',
      reply: requirements.question
    };
  }

  logger.info('Requirements extracted', requirements);
  const content = generateContent(requirements);
  const site = await generateWebsite(requirements, content);
  logger.info('Website generated', { siteId: site.siteId, outputDir: site.outputDir });
  const deployment = await deployWebsite(site);
  logger.info('Deployment complete', deployment);

  return {
    ok: true,
    status: 'complete',
    requirements,
    content,
    site,
    deployment,
    reply: [
      `✅ Website generated for ${requirements.businessName}!`,
      `🔗 Live URL: ${deployment.url}`,
      '',
      `Includes: ${requirements.sections.join(', ')}`,
      'Need changes? Message the update you want.'
    ].join('\n')
  };
}
