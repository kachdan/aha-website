/**
 * One layout for every service page: hero, signs, checks, what happens
 * when you call, questions, related links and the call band.
 */
import { callButton, callout, checklist, ctaBand, faq, featureCards, hero, join, related, requestButton, section, steps } from '../html.mjs';

export function servicePage(page) {
  const body = join(
    hero({
      crumb: { label: 'Services', href: 'services.html', current: page.name },
      title: page.title,
      lead: page.lead,
      actions: callButton() + requestButton(),
      photo: page.slug,
    }),
    section(`<h2>${page.signsTitle}</h2>${featureCards(page.signs)}`, { tone: 'wash' }),
    section(`<div class="aha-split aha-split--center"><div><h2>${page.checksTitle}</h2>${checklist(page.checks)}</div>${callout(page.callout)}</div>`),
    section(`<h2>What happens when you call</h2>${steps(page.steps)}`, { tone: 'blue' }),
    section(`<h2>${page.faqTitle}</h2>${faq(page.faq)}`),
    related(page.related),
    ctaBand(),
  );
  return {
    href: `${page.slug}.html`,
    // Tab title names the shop's town, kept short so Google shows all of it.
    title: `${page.name} in Cumming, GA`,
    description: page.description,
    section: 'Services',
    body,
  };
}
