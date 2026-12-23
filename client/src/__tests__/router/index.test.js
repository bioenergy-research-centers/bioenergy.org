import { describe, it, expect } from 'vitest';
import router from '@/router/index';

describe('router', () => {
  const routes = router.getRoutes();

  it('defines all expected routes', () => {
    const names = routes.map((r) => r.name);
    expect(names).toContain('home');
    expect(names).toContain('datasetSearch');
    expect(names).toContain('datasetShow');
    expect(names).toContain('schema-index');
    expect(names).toContain('schemaShow');
    expect(names).toContain('contact');
    expect(names).toContain('about');
    expect(names).toContain('mcpDocs');
  });

  it('maps / to home', () => {
    const home = routes.find((r) => r.name === 'home');
    expect(home.path).toBe('/');
  });

  it('maps /search to datasetSearch', () => {
    const search = routes.find((r) => r.name === 'datasetSearch');
    expect(search.path).toBe('/search');
  });

  it('maps /datasets/:id to datasetShow with props', () => {
    const show = routes.find((r) => r.name === 'datasetShow');
    expect(show.path).toBe('/datasets/:id');
    expect(show.props.default).toBe(true);
  });

  it('lazy loads contact route', () => {
    const contact = routes.find((r) => r.name === 'contact');
    expect(contact.path).toBe('/contact');
  });
  
  it('maps /mcp-docs to mcpDocs', () => {
    const mcpDocs = routes.find((r) => r.name === 'mcpDocs');
    expect(mcpDocs.path).toBe('/mcp-docs');
  });

  it('maps the integrations page and its use cases', () => {
    const path = (name) => routes.find((r) => r.name === name).path;
    expect(path('integrations')).toBe('/integrations');
    expect(path('miscanthusCuttingHeight')).toBe('/use-cases/miscanthus-cutting-height');
    expect(path('switchgrassFuelAndWinter')).toBe('/use-cases/switchgrass-fuel-and-winter');
  });
});
