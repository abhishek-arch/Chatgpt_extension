

const btn = document.querySelector('#activate-btn');
const div = document.querySelector('.question');

btn.addEventListener('click', async () => {
  
  let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

  
  if (!tab?.url?.startsWith('https://chatgpt.com/')) { 
    alert('⚠️ This extension works only on ChatGPT pages!');
    console.warn('❌ Not a ChatGPT page:', tab?.url);
    return;
  }

  
  const isVisible = window.getComputedStyle(btn).display !== 'none';
  btn.style.display = isVisible ? 'none' : 'block'; 

  
  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    function: question 
  }, (injectionResults) => {
    
    const quest = injectionResults?.[0]?.result || [];
    
    div.innerHTML = ''; 
    
    if (!Array.isArray(quest) || quest.length === 0) {
      const noEl = document.createElement('span');
      noEl.textContent = 'No user questions found';
      noEl.style.display = 'block';
      div.appendChild(noEl);
      return;
    }

    
    quest.forEach((qst) => {
      const span = document.createElement('span');
      span.innerText = `${qst}`; 
      span.style.display = 'block';
      span.style.cursor = 'pointer';
      span.style.padding = '6px 4px';
      span.style.borderBottom = '1px solid #eee';
      span.style.fontSize = '12px';

      
      span.addEventListener('click', () => {
        chrome.scripting.executeScript({
          target: { tabId: tab.id },
          args: [qst],
          func: function scrollAndHighlight(questionText) {
            try {
              
              const userMessages = document.querySelectorAll('div[data-message-author-role="user"]');
              let target = null;

              
              for (const msg of userMessages) {
                const innerDivs = msg.querySelectorAll('div');
                if (!innerDivs.length) continue;
                const lastInnerDiv = innerDivs[innerDivs.length - 1];
                const text = (lastInnerDiv?.innerText || '').trim();
                if (!text) continue;

                
                if (text.includes(questionText) || questionText.includes(text)) {
                  target = lastInnerDiv;
                  break;
                }
              }

              
              if (!target) {
                for (const msg of userMessages) {
                  if ((msg.innerText || '').includes(questionText)) {
                    const innerDivs = msg.querySelectorAll('div');
                    target = innerDivs[innerDivs.length - 1] || msg;
                    break;
                  }
                }
              }

              if (!target) {
                console.warn('Question not found on the page:', questionText);
                return false;
              }

              
              target.scrollIntoView({ behavior: 'smooth', block: 'center' });

              
              const originalBg = target.style.backgroundColor;
              const originalBoxShadow = target.style.boxShadow;
              const originalTransition = target.style.transition;

              target.style.transition = 'background-color 0.3s ease, box-shadow 0.3s ease';
              target.style.backgroundColor = 'rgba(255, 255, 0, 0.45)';
              target.style.boxShadow = '0 0 0 3px rgba(255, 200, 0, 0.35)';

              
              setTimeout(() => {
                target.style.backgroundColor = originalBg || '';
                target.style.boxShadow = originalBoxShadow || '';
                
                setTimeout(() => {
                  target.style.transition = originalTransition || '';
                }, 300);
              }, 2300);

              return true;
            } catch (err) {
              console.error('scrollAndHighlight error:', err);
              return false;
            }
          }
        });
      }); 

      div.appendChild(span);
    }); 
  }); 
}); 

async function question() {
  try {
    const userquest = document.querySelectorAll('div[data-message-author-role="user"]');
    const questions = [];

    userquest.forEach((element, index) => {
      const innerDivs = element.querySelectorAll('div');
      if (!innerDivs || innerDivs.length === 0) return;

      const lastInnerDiv = innerDivs[innerDivs.length - 1];
      const questionText = lastInnerDiv?.innerText?.trim() || null;
      if (questionText) {
        
        questions.push(`${index + 1}. ${questionText}`);
      }
    });

    console.log('Extracted questions:', questions);
    return questions; 
  } catch (err) {
    console.error('Error accessing user questions:', err);
    return [];
  }
}
