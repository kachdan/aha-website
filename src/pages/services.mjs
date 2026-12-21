/**
 * Services: one page with a section per kind of work and sticky tabs
 * that follow the section on screen.
 */
import { callButton, checklist, hero, icon, join, section } from '../html.mjs';
import { planBand, serviceArea } from '../sections.mjs';

const groups = [
  {
    id: 'heating',
    icon: 'flame',
    title: 'Heating',
    subtitle: 'When the heat quits, or just can&rsquo;t keep up',
    text: 'We find the cause, explain it in plain words, and tell you if it can wait.',
    links: [['More on furnace repair', 'furnace-repair.html'], ['More on heat pump repair', 'heat-pump-repair.html']],
    work: ['Furnace repair', 'Heat pump repair', 'Dual fuel systems, which pair a furnace with a heat pump'],
  },
  {
    id: 'cooling',
    icon: 'snowflake',
    title: 'Cooling',
    subtitle: 'When it runs all day and the house is still warm',
    text: 'Not cooling doesn&rsquo;t always mean a new system. We check the simple things first.',
    links: [['More on AC repair', 'ac-repair.html'], ['More on heat pump repair', 'heat-pump-repair.html']],
    work: ['Air conditioner repair', 'Heat pump repair', 'Parts repaired or replaced'],
  },
  {
    id: 'new-systems',
    icon: 'air-vent',
    title: 'New systems',
    subtitle: 'When fixing it no longer makes sense',
    text: 'We size it for your house, and walk you through the choices before you decide.',
    links: [['More on new heating and cooling systems', 'new-systems.html'], ['More on ductless mini splits', 'ductless-mini-splits.html']],
    work: ['Furnaces, air conditioners and heat pumps', 'Dual fuel systems that run on gas and electricity', 'Ductless mini splits for garages, sunrooms and older homes'],
  },
  {
    id: 'air',
    icon: 'droplets',
    title: 'Air and controls',
    subtitle: 'When the temperature is fine but the air isn&rsquo;t',
    text: 'Too dry in winter, sticky in summer, or dusty all year. There&rsquo;s usually a fix.',
    links: [],
    work: ['Whole-home humidifiers and dehumidifiers', 'Air purifiers that sit inside the ductwork', 'Thermostats'],
  },
];

const tabs = () =>
  `<nav class="aha-tabs" aria-label="Sections on this page"><ul class="aha-tabs__list">${[...groups, { id: 'plan', icon: 'calendar-check', title: 'Maintenance plan' }]
    .map(({ id, icon: iconName, title }) => `<li><a href="#${id}">${icon(iconName)}<span>${title}</span></a></li>`)
    .join('')}</ul></nav>`;

export function services() {
  const body = join(
    hero({
      eyebrow: 'Services',
      title: 'Heating and cooling, start to finish',
      lead: 'Repairs, new systems and upkeep for homes across north metro Atlanta. Pick a section, or just call.',
      actions: callButton(),
    }),
    tabs(),
    groups.map(({ id, icon: iconName, title, subtitle, text, links, work }, n) =>
      section(
        join(
          '<div class="aha-split">',
          `<div>${icon(iconName, 'aha-split__icon')}<h2>${title}</h2><h3>${subtitle}</h3><p class="aha-muted">${text}</p>`,
          links.length && `<ul class="aha-link-list">${links.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul>`,
          '</div>',
          `<div class="aha-panel"><p class="aha-panel__title">What we do</p>${checklist(work)}</div>`,
          '</div>',
        ),
        { id, tone: n % 2 ? 'wash' : 'light' },
      ),
    ),
    planBand(),
    serviceArea(),
  );
  return {
    href: 'services.html',
    title: 'Services',
    description: 'Heating and cooling repair, new systems, ductless mini splits, air quality and maintenance for homes in Cumming and north metro Atlanta.',
    section: 'Services',
    body,
  };
}
