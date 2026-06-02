import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { extractRequirements, generateContent } from '../src/ai/processor.js';
import { generateWebsite } from '../src/generator/builder.js';
import { deployWebsite } from '../src/deployment/deployer.js';

const restaurant = await extractRequirements('I need a restaurant website for Bella Italia with menu and contact');
assert.equal(restaurant.type, 'restaurant');
assert.equal(restaurant.businessName, 'Bella Italia');
assert.ok(restaurant.sections.includes('menu'));

const portfolio = await extractRequirements('Build me a portfolio website for Aarav Photography');
assert.equal(portfolio.type, 'portfolio');

const content = generateContent(portfolio);
assert.ok(content.headline.includes(portfolio.businessName));

const site = await generateWebsite(portfolio, content);
assert.ok(existsSync(`${site.outputDir}/index.html`));
assert.ok(existsSync(`${site.outputDir}/styles.css`));

const deployment = await deployWebsite(site);
assert.ok(deployment.url.includes('/sites/'));

console.log('All tests passed.');
