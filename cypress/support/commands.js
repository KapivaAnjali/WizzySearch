// Custom command to close the Kapiva testing popup by clicking the X button
Cypress.Commands.add('closeKapivaPopup', () => {
  // Step 1: Wait and verify the popup exists by checking for the text
  cy.get('body', { timeout: 3000 }).then(($body) => {
    const bodyText = $body.text();
    const hasPopup = bodyText.includes('KAPIVA - TESTING') || 
                     (bodyText.includes('KAPIVA') && bodyText.includes('TESTING'));
    
    // If popup doesn't exist, exit early
    if (!hasPopup) {
      return;
    }
    
    // Step 2: Find the popup container div and verify it exists
    cy.window().then((win) => {
      const allElements = Array.from(win.document.querySelectorAll('*'));
      let popupContainer = null;
      
      // Find the popup container div
      for (const el of allElements) {
        if (el.textContent && el.textContent.includes('KAPIVA - TESTING')) {
          let container = el;
          let maxDepth = 20;
          
          while (container && container !== win.document.body && maxDepth > 0) {
            const style = win.getComputedStyle(container);
            const zIndex = parseInt(style.zIndex) || 0;
            const position = style.position;
            const display = style.display;
            
            // Verify this is the modal container (fixed/absolute position, visible)
            if ((position === 'fixed' || position === 'absolute' || zIndex > 100) && 
                display !== 'none') {
              popupContainer = container;
              break;
            }
            container = container.parentElement;
            maxDepth--;
          }
          
          if (popupContainer) break;
        }
      }
      
      // Step 3: Verify popup container exists, then find and click close button
      if (popupContainer) {
        // Verify the popup div is visible
        const popupStyle = win.getComputedStyle(popupContainer);
        if (popupStyle.display === 'none' || popupStyle.visibility === 'hidden') {
          return; // Popup is hidden, skip
        }
        
        // Find the close button (X) inside the verified popup
        const closeSelectors = [
          '[class="w-[18px] lg:w-[20px]"]', // Specific selector you found
          '[class*="w-[18px]"]',
          '[class*="w-[20px]"]',
          'button[aria-label*="close" i]',
          'button[aria-label*="Close" i]',
          'button[title*="close" i]',
          'button[title*="×"]',
          'button[title*="X"]',
          'svg[class*="close" i]',
          '.close',
          '[class*="close" i]',
          'button:last-child',
          'button'
        ];
        
        let closeButton = null;
        for (const selector of closeSelectors) {
          try {
            closeButton = popupContainer.querySelector(selector);
            if (closeButton) {
              const btnStyle = win.getComputedStyle(closeButton);
              // Verify close button is visible
              if (btnStyle.display !== 'none' && btnStyle.visibility !== 'hidden') {
                break;
              }
            }
          } catch (e) {
            // Continue to next selector
          }
        }
        
        // Step 4: Verify close button exists, then click it
        if (closeButton) {
          // Clean up backdrop/overlay BEFORE clicking (to avoid DOM issues)
          win.document.querySelectorAll(
            '.modal-backdrop, [class*="backdrop"], [class*="overlay"]'
          ).forEach(el => el.remove());
          
          // Restore body state BEFORE clicking
          win.document.body.classList.remove('modal-open', 'overflow-hidden');
          win.document.body.style.overflow = '';
          win.document.body.style.paddingRight = '';
          
          // Click the verified close button using native click only
          // Don't use Cypress wrap/click to avoid chaining issues
          try {
            closeButton.click();
          } catch (e) {
            // If native click fails, try dispatching a click event
            const clickEvent = new MouseEvent('click', {
              bubbles: true,
              cancelable: true,
              view: win
            });
            closeButton.dispatchEvent(clickEvent);
          }
          
          // Use setTimeout instead of cy.wait() to avoid chaining issues
          // This runs in the browser context, not Cypress command queue
          setTimeout(() => {
            // Additional cleanup after click if needed
            win.document.querySelectorAll(
              '.modal-backdrop, [class*="backdrop"], [class*="overlay"]'
            ).forEach(el => el.remove());
          }, 100);
        } else {
          // Fallback: Remove modal if no close button found
          popupContainer.remove();
          
          // Clean up backdrop/overlay
          win.document.querySelectorAll(
            '.modal-backdrop, [class*="backdrop"], [class*="overlay"]'
          ).forEach(el => el.remove());
          
          // Restore body state
          win.document.body.classList.remove('modal-open', 'overflow-hidden');
          win.document.body.style.overflow = '';
          win.document.body.style.paddingRight = '';
        }
      } else {
        // Fallback: Try pressing Escape if popup container not found
        cy.get('body').type('{esc}', { force: true, log: false });
      }
    });
  });
});

// Custom command to send Slack notification
Cypress.Commands.add('sendSlackNotification', (searchTerm, searchUrl) => {
  const timestamp = new Date().toLocaleString('en-US', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });

  const message = `✅ *Search Verification Successful*\n\n` +
    `*Search Term:* ${searchTerm}\n` +
    `*Source URL:* ${searchUrl}\n` +
    `*Date & Time:* ${timestamp}\n` +
    `*Status:* ✅ Verified - Search results page displayed correctly with products`;

  cy.task('sendSlackMessage', {
    message: message,
    url: searchUrl,
    timestamp: timestamp
  }).then((result) => {
    if (result) {
      cy.log('Slack notification sent successfully');
    } else {
      cy.log('Slack notification skipped (webhook not configured)');
    }
  });
});

// Note: We're not overriding visit/click to avoid promise chaining issues
// Instead, call cy.closeKapivaPopup() manually after visits and clicks in your tests

