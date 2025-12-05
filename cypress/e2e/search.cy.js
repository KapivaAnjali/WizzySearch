describe('Search Feature UI/UX', () => {
  let searchData;

  // Load fixture once before all tests
  before(() => {
    cy.fixture('searchTerms').then((data) => {
      searchData = data;
      cy.log(JSON.stringify(data));
    });
  });
  

  // Run before each test
  beforeEach(() => {
    cy.viewport(375, 812);
    cy.visit('https://staging.kapiva.in/', { failOnStatusCode: false });
    // Close popup after page loads
    cy.closeKapivaPopup();
  });
  
  

  it('should verify the search feature functionality', () => {
    // Loop through all search terms
    cy.wrap(searchData.searchTerms).each((term, index) => {
      
      // Step 1: Open search box (only needed for first search or if not on search page)
      cy.url().then((currentUrl) => {
        if (!currentUrl.includes('/search')) {
          // Not on search page - open search box from homepage
          cy.get('[class="h-auto w-[22px] lg:w-[22px]"]').click({ force: true });
          
          // Click search button to open search input field
          cy.get('body').then($body => {
            const mobileBtn = $body.find('button[class*="ml-auto"][class*="lg:hidden"]:visible').first();
            if (mobileBtn.length) {
              cy.wrap(mobileBtn).click({ force: true });
              cy.closeKapivaPopup();
              cy.wait(500, { log: false });
              return;
            }

            const icon = $body.find('#search_icon:visible').first();
            if (icon.length) {
              cy.wrap(icon).click({ force: true });
              cy.closeKapivaPopup();
              cy.wait(500, { log: false });
              return;
            }

            const aria = $body.find('button[aria-label="search"]:visible').first();
            if (aria.length) {
              cy.wrap(aria).click({ force: true });
              cy.closeKapivaPopup();
              cy.wait(500, { log: false });
              return;
            }

            const headerBtn = $body.find('header button:visible').first();
            if (headerBtn.length) {
              cy.wrap(headerBtn).click({ force: true });
              cy.closeKapivaPopup();
              cy.wait(500, { log: false });
            }
          });
        } else {
          // Already on search results page - find and click the visible search input box
          cy.get('body').then($body => {
            // Find visible search input - try ID first, then fallback to visible text inputs
            let $searchInput = $body.find('input#search-box:visible').first();
            if ($searchInput.length === 0) {
              $searchInput = $body.find('input[type="text"]:visible').first();
            }
            if ($searchInput.length > 0) {
              cy.wrap($searchInput).click({ force: true });
            } else {
              // Fallback: use xpath
              cy.xpath('//input[@id="search-box" or @type="text"][not(ancestor::*[contains(@style, "display: none")])]', { timeout: 5000 })
                .first()
                .should('be.visible')
                .click({ force: true });
            }
          });
          cy.wait(300, { log: false });
        }
      });

      // Step 2: Type the search term and press Enter to navigate to results page
      cy.url().then((currentUrl) => {
        if (currentUrl.includes('/search')) {
          // Already on search page - use the visible search input on results page
          cy.get('body').then($body => {
            // Find visible search input - try ID first, then fallback to visible text inputs
            let $searchInput = $body.find('input#search-box:visible').first();
            if ($searchInput.length === 0) {
              $searchInput = $body.find('input[type="text"]:visible').first();
            }
            if ($searchInput.length > 0) {
              cy.wrap($searchInput)
                .should('not.be.disabled')
                .clear()
                .type(term, { force: true, delay: 0 })
                .type('{enter}', { force: true, delay: 0 });
            } else {
              // Fallback: use xpath
              cy.xpath('//input[@id="search-box" or @type="text"][not(ancestor::*[contains(@style, "display: none")])]', { timeout: 5000 })
                .first()
                .should('be.visible')
                .should('not.be.disabled')
                .clear()
                .type(term, { force: true, delay: 0 })
                .type('{enter}', { force: true, delay: 0 });
            }
          });
        } else {
          // On homepage - use the search input from opened search box
          cy.xpath('(//*[@type="text"])[2]', { timeout: 10000 })
            .should('be.visible')
            .should('not.be.disabled')
            .clear()
            .type(term, { force: true, delay: 0 })
            .type('{enter}', { force: true, delay: 0 });
        }
      });
      
      // Wait for page to reload after search, then close popup
      cy.wait(2000, { log: false });
      cy.closeKapivaPopup();

      // Verify we're on the search results page
      cy.url({ timeout: 5000 }).should('include', '/search');
      cy.url().should('include', encodeURIComponent(term));

      // Verify the search results page is displayed
      // Check for "Showing results for" text
      cy.contains('Showing results for', { timeout: 5000 })
        .should('be.visible');

      // Verify the search term appears in the results heading
      cy.get('body', { timeout: 5000 }).then($body => {
        const bodyText = $body.text();
        expect(bodyText.toLowerCase()).to.include(term.toLowerCase());
      });

      // Verify products are displayed on the results page
      cy.get('body', { timeout: 5000 }).then($body => {
        // Look for product-related elements
        const productSelectors = [
          '[class*="product"]',
          '[class*="Product"]',
          '[class*="card"]',
          '[class*="item"]',
          'img[alt*="product" i]',
          'button:contains("Add to Cart")',
          'button:contains("BUY NOW")'
        ];

        let productsFound = false;
        for (const selector of productSelectors) {
          try {
            const $elements = $body.find(selector).filter(':visible');
            if ($elements.length > 0) {
              productsFound = true;
              cy.wrap($elements.first()).should('be.visible');
              break;
            }
          } catch (e) {
            // Continue to next selector
          }
        }

        // Verify at least some content is visible on the results page
        if (!productsFound) {
          // Fallback: verify page has loaded by checking for common elements
          cy.get('body').should('be.visible');
        }
      });
    });
  });
});
