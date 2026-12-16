describe('Dataset creator and contributor credits', () => {
  it('previews the creators and shows contributors by role on the detail page', () => {
    const item = {
      uid: 'GLBRC_credits', schema_version: '0.2.2', brc: 'GLBRC', title: 'Mixed creator dataset',
      creator: [
        { name: 'Avery' }, { name: 'Taylor', individual_roles: ['FirstAuthor'] },
        { name: 'Casey', individual_roles: ['CorrespondingAuthor'], affiliations: [{ organizationName: 'State University' }] },
        { name: 'Jordan' },
      ],
      organizational_creators: [{ organizationName: 'Fieldwork Consortium' }],
    };
    const contributors = [
      { name: 'Quinn', contributorType: 'Editor', individual_roles: ['CorrespondingAuthor'], email: 'quinn@example.org' }, { name: 'Avery', contributorType: 'Editor' },
      { name: 'Robin', contributorType: 'ProjectLeader' }, { name: 'Jo' }, { name: 'Sam', contributorType: 'Other' },
    ];
    cy.intercept({ method: 'GET', pathname: '/api/datasets' }, {
      body: { items: [item], totalResults: 1, totalPages: 1, query: { page: 1 } },
    });
    cy.intercept({ method: 'GET', pathname: '/api/datasets/facets' }, { body: {} });
    cy.intercept({ method: 'GET', pathname: `/api/datasets/${item.uid}` }, { body: { ...item, contributors } });
    cy.intercept({ method: 'GET', pathname: `/api/datasets/lookup/${item.uid}` }, { body: { datasets: [] } });

    cy.visit('/search?q=mixed');
    const names = elements => [...elements].map(el => el.textContent.trim());
    cy.get('#search-results-list .author-list').within(() => {
      cy.get('.author-name').should(els => expect(names(els)).to.deep.equal(['Taylor', 'Avery', 'Jordan']));
      cy.contains('+2 more').should('be.visible');
    });
    cy.contains('#search-results-list a', item.title).click();
    cy.get('main .author-list').first().within(() => {
      cy.get('.author-name').should(els => expect(names(els)).to.deep.equal([
        'Taylor', 'Avery', 'Casey', 'Jordan', 'Fieldwork Consortium',
      ]));
      cy.contains('.author-name', 'Casey').parent().find('.bi-envelope').should('exist');
      cy.get('.bi-info-circle').should('have.attr', 'title', 'State University');
    });
    cy.get('main .contributor-list').within(() => {
      cy.contains('.author-name', 'Quinn').parent().find('.bi-envelope')
        .should('have.attr', 'title', 'Corresponding author: quinn@example.org');
      cy.contains('h3', 'Contributors').should('be.visible');
      cy.get('strong').should(els => expect(names(els)).to.deep.equal(['Editor (2)', 'Project Leader (1)', 'Role unspecified (1)', 'Other (1)']));
      cy.get('.author-name').should(els => expect(names(els)).to.deep.equal(['Quinn', 'Avery', 'Robin', 'Jo', 'Sam']));
    });
  });
});
