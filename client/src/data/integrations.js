// Entries on the Integrations & Use Cases page, in the order shown. Give each one an
// illustration component (viewBox 0 0 600 240) and either `href` for another website or
// `to` for a page on this one.
import PoplarIllustration from '@/components/use-cases/PoplarIllustration.vue';
import StubbleIllustration from '@/components/use-cases/StubbleIllustration.vue';

export const integrations = [
  {
    id: 'populus',
    kind: 'Website',
    title: 'Populus: the Poplar Genome Portal',
    by: 'Oak Ridge National Laboratory',
    blurb: 'A portal for poplar research. Its research assistant answers questions by searching Bioenergy.org first, and each answer links to the records it used.',
    action: 'Visit Populus',
    href: 'https://fair.ornl.gov/poplar/',
    illustration: PoplarIllustration,
  },
  {
    id: 'miscanthus-cutting-height',
    kind: 'How-to',
    title: 'From a question to a chart with the MCP server',
    by: 'Bioenergy.org',
    blurb: 'How much miscanthus is left in the field at harvest? Ask an AI assistant to find the data, save it to folders, and compare it with your own field in a notebook.',
    action: 'Follow the steps',
    to: { name: 'miscanthusCuttingHeight' },
    illustration: StubbleIllustration,
  },
];
