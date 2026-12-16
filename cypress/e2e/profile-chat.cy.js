describe('Profile assistant', () => {
  it('opens, sends a question, preserves history on close and clears it', () => {
    let releaseReply;
    const pendingReply = new Cypress.Promise(resolve => { releaseReply = resolve; });
    cy.intercept('POST', '/api/chat', request => pendingReply.then(() => {
      request.reply({ statusCode: 200, body: { answer: 'Janzen welcomes remote work aligned with Philippine daytime or mid-shift hours.' } });
    })).as('chat');
    cy.visit('/');
    cy.get('button[aria-label="Ask about Janzen"]').click();
    cy.get('#chat-message').should('have.focus').type('What work interests him?{enter}');
    cy.get('[role="log"]').should('contain', 'What work interests him?');
    cy.get('[role="status"]').should('contain', "Checking Janzen's profile");
    cy.get('#chat-message').should('have.value', '').type('A follow-up draft');
    cy.then(() => { releaseReply(); });
    cy.wait('@chat').its('request.body.messages').should('deep.equal', [{ role: 'user', content: 'What work interests him?' }]);
    cy.get('[role="log"]').should('contain', 'Janzen welcomes remote work');
    cy.get('#chat-message').should('have.value', 'A follow-up draft');
    cy.get('#chat-message').type('{esc}');
    cy.get('#profile-chat').should('not.exist');
    cy.get('button[aria-label="Ask about Janzen"]').should('have.focus').click();
    cy.get('[role="log"]').should('contain', 'Janzen welcomes remote work');
    cy.contains('button', 'Clear conversation').click();
    cy.get('[role="log"]').should('not.contain', 'Janzen welcomes remote work');
  });

  it('keeps a failed question available for retry on a narrow screen', () => {
    cy.viewport(375, 667);
    cy.intercept('POST', '/api/chat', { statusCode: 200, body: { answer: 'Janzen built TextSimEngine.' } }).as('retry');
    cy.intercept({ method: 'POST', url: '/api/chat', times: 1 }, { statusCode: 503, body: { error: 'The free assistant is unavailable right now.' } });
    cy.visit('/');
    cy.get('button[aria-label="Ask about Janzen"]').click();
    cy.get('#chat-message').type('What projects has Janzen built?');
    cy.get('button[aria-label="Send message"]').click();
    cy.get('[role="alert"]').should('contain', 'free assistant is unavailable');
    cy.get('#chat-message').should('have.value', '');
    cy.get('[role="log"]').should('contain', 'What projects has Janzen built?');
    cy.get('#profile-chat').then($panel => {
      const box = $panel[0].getBoundingClientRect();
      expect(box.left).to.be.at.least(0);
      expect(box.right).to.be.at.most(375);
      expect(box.top).to.be.at.least(0);
    });
    cy.contains('button', 'Retry').click();
    cy.wait('@retry').its('request.body.messages').should('deep.equal', [{ role: 'user', content: 'What projects has Janzen built?' }]);
    cy.get('[role="log"]').should('contain', 'Janzen built TextSimEngine.');
    cy.get('[role="log"] p').should($paragraphs => {
      expect([...$paragraphs].filter(paragraph => paragraph.textContent === 'What projects has Janzen built?')).to.have.length(1);
    });
  });
});
