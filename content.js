// Function to safely query the DOM with a timeout
const safeQuerySelector = (selector, parent = document, timeout = 1000) => {
  return new Promise((resolve) => {
    const element = parent.querySelector(selector);
    if (element) return resolve(element);

    const observer = new MutationObserver(() => {
      const element = parent.querySelector(selector);
      if (element) {
        observer.disconnect();
        resolve(element);
      }
    });

    observer.observe(parent, {
      childList: true,
      subtree: true
    });

    // Stop observing after timeout
    setTimeout(() => {
      observer.disconnect();
      resolve(null);
    }, timeout);
  });
};

// Function to create and add the copy button
async function addCopyButton() {
  try {
    // Wait for the target div to be available
    const targetDiv = await safeQuerySelector('.logged-in.ml-auto.mr-3.flex.items-center.gap-3');
    if (!targetDiv) return;

    // Check if button already exists
    if (document.querySelector('button[aria-label="Copy headings"]')) return;

    // Create the copy button
    const copyButton = document.createElement('button');
    copyButton.className = 'text-default h-9 flex-shrink-0 basis-12';
    copyButton.setAttribute('aria-label', 'Copy headings');
    copyButton.title = 'Copy headings';

    // Add the copy icon
    copyButton.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" 
           stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" 
           class="content-default-subdued h-6 w-6">
        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
      </svg>
    `;

    // Function to get all headings from the lesson content
    const getHeadings = () => {
      const lessonContainer = document.querySelector('.learner-mode.ed-grid-main.lessonPage_lesson-page__lqZB2');
      if (!lessonContainer) return [];

      // Use more specific selector to avoid performance issues
      const contentArea = lessonContainer.querySelector('[id^="view-collection-article-content-root"]');
      if (!contentArea) return [];

      // Only get h1-h3 to avoid too many elements
      return Array.from(contentArea.querySelectorAll('h1, h2, h3'));
    };

    // Function to create a markdown table of contents
    const createTOC = () => {
      try {
        const headings = getHeadings();
        if (!headings || headings.length === 0) return null;

        let toc = '';
        let currentLevel = 0;

        for (let i = 0; i < Math.min(headings.length, 50); i++) { // Limit to 50 headings
          const heading = headings[i];
          const level = parseInt(heading.tagName[1]);
          let text = heading.textContent.trim();
          // Remove succeeding # from the text.
          if (text.endsWith('#')) {
            text = text.slice(0, -1);
          }

          if (!text) continue;

          // Add indentation based on heading level
          const indent = '  '.repeat(level - 1);

          // Add newline if this is a higher level than the previous heading
          if (level < currentLevel) {
            toc += '\n';
          }

          toc += `${indent}- ${text}\n`;
          currentLevel = level;
        }

        return toc.trim();
      } catch (error) {
        console.error('Error creating TOC:', error);
        return null;
      }
    };

    // Add click event listener with debounce
    let isProcessing = false;
    copyButton.addEventListener('click', async () => {
      if (isProcessing) return;
      isProcessing = true;

      try {
        const toc = createTOC();

        if (toc) {
          await navigator.clipboard.writeText(toc);

          // Visual feedback
          const originalTitle = copyButton.title;
          copyButton.title = 'Copied!';
          copyButton.querySelector('svg').style.color = '#10B981';

          // Reset after 2 seconds
          setTimeout(() => {
            copyButton.title = originalTitle;
            copyButton.querySelector('svg').style.color = '';
            isProcessing = false;
          }, 2000);
        } else {
          console.log('No headings found in the lesson content');
          isProcessing = false;
        }
      } catch (err) {
        console.error('Failed to copy headings: ', err);
        isProcessing = false;
      }
    });

    // Insert the copy button before the last button in the div
    const buttons = targetDiv.querySelectorAll('button');
    if (buttons.length > 0) {
      targetDiv.insertBefore(copyButton, buttons[buttons.length - 1]);
    } else {
      targetDiv.appendChild(copyButton);
    }
  } catch (error) {
    console.error('Error initializing copy button:', error);
  }
}

// Run the function when the page loads
const init = () => {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(addCopyButton, 1000); // Add delay to ensure page is interactive
    });
  } else {
    setTimeout(addCopyButton, 1000);
  }

  // Also run when new content is loaded (for SPAs)
  const observer = new MutationObserver((mutations) => {
    if (document.querySelector('.logged-in.ml-auto.mr-3.flex.items-center.gap-3') &&
        !document.querySelector('button[aria-label="Copy headings"]')) {
      setTimeout(addCopyButton, 1000);
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
};

// Start the initialization
init();
