/**
 * One layout for every service page: hero, signs, checks, what happens
 * when you call, questions, related links and the call band.
 */
import { callButton, callout, checklist, ctaBand, faq, featureCards, hero, join, related, scheduleButton, section, steps } from '../html.mjs';

export function servicePage(page) {
  const body = join(
    hero({
      crumb: { label: 'Services', href: 'services.html', current: page.name },
      title: page.title,
      lead: page.lead,
      actions: callButton() + scheduleButton(),
    }),
    section(`<h2>${page.signsTitle}</h2>${featureCards(page.signs)}`, { tone: 'pale' }),
    section(`<div class="aha-split aha-split--center"><div><h2>${page.checksTitle}</h2>${checklist(page.checks)}</div>${callout(page.callout)}</div>`),
    section(`<h2>What happens when you call</h2>${steps(page.steps)}`, { tone: 'tint' }),
    section(`<h2>${page.faqTitle}</h2>${faq(page.faq)}`),
    related(page.related),
    ctaBand(),
  );
  return {
    href: `${page.slug}.html`,
    title: page.name,
    description: page.description,
    section: 'Services',
    body,
  };
}
