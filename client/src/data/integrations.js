// Entries on the Integrations & Use Cases page, in the order shown. Give each one an
// illustration component (viewBox 0 0 600 240) and either `href` for another website or
// `to` for a page on this one.
import DroughtIllustration from '@/components/use-cases/DroughtIllustration.vue';
import PoplarIllustration from '@/components/use-cases/PoplarIllustration.vue';
import StubbleIllustration from '@/components/use-cases/StubbleIllustration.vue';
import SwitchgrassIllustration from '@/components/use-cases/SwitchgrassIllustration.vue';

export const integrations = [
  {
    id: 'populus',
    title: 'Populus: the Poplar Genome Portal',
    byline: 'Oak Ridge National Laboratory',
    blurb: 'A portal for poplar research. Its research assistant answers questions by searching Bioenergy.org first, and each answer links to the records it used.',
    action: 'Visit Populus',
    href: 'https://fair.ornl.gov/poplar/',
    illustration: PoplarIllustration,
  },
  {
    id: 'drought-and-fuel',
    title: 'From three centers to an open research question',
    byline: 'How-to by Bioenergy.org',
    blurb: 'Does drought affect conversion, or only yield? Three Bioenergy Research Centers measured it in three crops and reported three different outcomes. Line their data up, and a clear next experiment comes into view.',
    action: 'Follow the steps',
    to: { name: 'droughtAndFuel' },
    illustration: DroughtIllustration,
  },
  {
    id: 'switchgrass-fuel-and-winter',
    title: 'Joining data from two research centers',
    byline: 'How-to by Bioenergy.org',
    blurb: 'Which switchgrass makes cheap fuel and survives the winter? Two centers grew many of the same plants. Find both studies, join them in a notebook, and explore the results on a 3D map.',
    action: 'Follow the steps',
    to: { name: 'switchgrassFuelAndWinter' },
    illustration: SwitchgrassIllustration,
  },
  {
    id: 'miscanthus-cutting-height',
    title: 'From a question to a chart with the MCP server',
    byline: 'How-to by Bioenergy.org',
    blurb: 'How much miscanthus is left in the field at harvest? Ask an AI assistant to find the data, save it to folders, and compare it with your own field in a notebook.',
    action: 'Follow the steps',
    to: { name: 'miscanthusCuttingHeight' },
    illustration: StubbleIllustration,
  },
];
