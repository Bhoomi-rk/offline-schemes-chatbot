// Chat Interface Management
const chatContainer = document.getElementById('chat-container');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const quickBtns = document.querySelectorAll('.quick-btn');

// Add message to chat
function addMessage(text, isUser = false, isHTML = false) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'bot'}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    if (isHTML) {
        contentDiv.innerHTML = text;
    } else {
        contentDiv.textContent = text;
    }
    
    messageDiv.appendChild(contentDiv);
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    
    return messageDiv;
}

// Show typing indicator
function showTyping() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot';
    typingDiv.id = 'typing-indicator';
    
    const typingContent = document.createElement('div');
    typingContent.className = 'typing-indicator';
    typingContent.innerHTML = '<span></span><span></span><span></span>';
    
    typingDiv.appendChild(typingContent);
    chatContainer.appendChild(typingDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function hideTyping() {
    const typing = document.getElementById('typing-indicator');
    if (typing) typing.remove();
}

// Extract user information from input
function extractUserInfo(input) {
    const lowerInput = input.toLowerCase();
    const info = {
        age: null,
        occupation: [],
        gender: null,
        location: null,
        income: null,
        interests: []
    };
    
    // Extract age
    const ageMatch = lowerInput.match(/(\d+)\s*(?:year|yr|y\.o)/i) || 
                     lowerInput.match(/age\s*(?:is|:)?\s*(\d+)/i);
    if (ageMatch) {
        info.age = parseInt(ageMatch[1]);
    }
    
    // Extract occupation
    const occupations = ['farmer', 'student', 'entrepreneur', 'business', 'vendor', 'hawker', 
                        'self-employed', 'unemployed', 'worker', 'teacher'];
    occupations.forEach(occ => {
        if (lowerInput.includes(occ)) {
            info.occupation.push(occ);
        }
    });
    
    // Extract gender
    if (lowerInput.match(/\b(woman|female|girl|mother|pregnant|daughter)\b/)) {
        info.gender = 'female';
    } else if (lowerInput.match(/\b(man|male|boy|father|son)\b/)) {
        info.gender = 'male';
    }
    
    // Extract location
    if (lowerInput.match(/\b(rural|village|countryside)\b/)) {
        info.location = 'rural';
    } else if (lowerInput.match(/\b(urban|city|town)\b/)) {
        info.location = 'urban';
    }
    
    // Extract income (in lakhs or specific amounts)
    const incomeMatch = lowerInput.match(/income\s*(?:is|of|:)?\s*(?:₹|rs\.?|rupees?)?\s*(\d+)\s*(lakh|lac|l)?/i);
    if (incomeMatch) {
        let amount = parseInt(incomeMatch[1]);
        if (incomeMatch[2]) {
            amount *= 100000; // Convert lakhs to rupees
        }
        info.income = amount;
    }
    
    // Extract interests/needs
    const interests = ['education', 'scholarship', 'loan', 'business', 'health', 
                      'housing', 'skill', 'training', 'pension', 'agriculture'];
    interests.forEach(interest => {
        if (lowerInput.includes(interest)) {
            info.interests.push(interest);
        }
    });
    
    return info;
}

// Match schemes based on user info
async function findEligibleSchemes(userInfo) {
    const allSchemes = await getAllSchemes();
    const eligibleSchemes = [];
    
    for (const scheme of allSchemes) {
        let score = 0;
        let matchReasons = [];
        
        // Check age eligibility
        if (userInfo.age && scheme.eligibility.ageRange) {
            const [minAge, maxAge] = scheme.eligibility.ageRange;
            if (userInfo.age >= minAge && userInfo.age <= maxAge) {
                score += 3;
                matchReasons.push(`Age matches (${minAge}-${maxAge} years)`);
            }
        }
        
        // Check occupation
        if (userInfo.occupation.length > 0 && scheme.eligibility.occupation) {
            const occupationMatch = userInfo.occupation.some(occ => 
                scheme.eligibility.occupation.some(schemeOcc => 
                    schemeOcc.toLowerCase().includes(occ) || occ.includes(schemeOcc.toLowerCase())
                )
            );
            if (occupationMatch) {
                score += 5;
                matchReasons.push(`Occupation matches`);
            }
        }
        
        // Check gender
        if (userInfo.gender && scheme.eligibility.gender) {
            if (scheme.eligibility.gender.includes(userInfo.gender)) {
                score += 4;
                matchReasons.push(`Gender-specific scheme`);
            }
        }
        
        // Check location
        if (userInfo.location && scheme.eligibility.location) {
            if (scheme.eligibility.location.includes(userInfo.location)) {
                score += 3;
                matchReasons.push(`Location matches (${userInfo.location})`);
            }
        }
        
        // Check income limit
        if (userInfo.income && scheme.eligibility.incomeLimit) {
            if (userInfo.income <= scheme.eligibility.incomeLimit) {
                score += 4;
                matchReasons.push(`Income within limit (₹${scheme.eligibility.incomeLimit.toLocaleString('en-IN')})`);
            }
        }
        
        // Check keywords/interests
        if (userInfo.interests.length > 0) {
            const keywordMatch = userInfo.interests.some(interest =>
                scheme.keywords.some(keyword => 
                    keyword.toLowerCase().includes(interest) || interest.includes(keyword.toLowerCase())
                )
            );
            if (keywordMatch) {
                score += 2;
                matchReasons.push(`Matches your interests`);
            }
        }
        
        // If no specific criteria, still include if keywords match input
        if (score === 0 && userInfo.interests.length === 0) {
            score = 1; // Give minimal score to show all schemes
        }
        
        if (score > 0) {
            eligibleSchemes.push({
                ...scheme,
                matchScore: score,
                matchReasons: matchReasons
            });
        }
    }
    
    // Sort by match score
    eligibleSchemes.sort((a, b) => b.matchScore - a.matchScore);
    
    return eligibleSchemes;
}

// Create scheme card HTML
function createSchemeCard(scheme) {
    const reasonsHTML = scheme.matchReasons && scheme.matchReasons.length > 0
        ? `<div class="eligibility-match">✓ ${scheme.matchReasons.join(' • ')}</div>`
        : '';
    
    return `
        <div class="scheme-card">
            <h3>${scheme.name}</h3>
            <span class="category">${scheme.category}</span>
            <p><strong>Description:</strong> ${scheme.description}</p>
            <div class="benefits">
                <strong>Benefits:</strong> ${scheme.benefits}
            </div>
            <p><strong>Documents needed:</strong> ${scheme.documents.join(', ')}</p>
            ${reasonsHTML}
        </div>
    `;
}

// Process user message
async function processMessage(message) {
    showTyping();
    
    // Simulate slight delay for natural feel
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const userInfo = extractUserInfo(message);
    console.log('Extracted user info:', userInfo);
    
    const eligibleSchemes = await findEligibleSchemes(userInfo);
    
    hideTyping();
    
    if (eligibleSchemes.length === 0) {
        addMessage("I couldn't find any schemes matching your specific criteria. Could you provide more details like your age, occupation, or what kind of support you're looking for? For example: 'I'm a 25-year-old student looking for scholarship' or 'I'm a farmer needing agricultural support'.");
        return;
    }
    
    // Create response
    let response = `I found ${eligibleSchemes.length} scheme${eligibleSchemes.length > 1 ? 's' : ''} you may be eligible for:<br><br>`;
    
    // Show top 5 schemes
    const topSchemes = eligibleSchemes.slice(0, 5);
    topSchemes.forEach(scheme => {
        response += createSchemeCard(scheme);
    });
    
    if (eligibleSchemes.length > 5) {
        response += `<p style="text-align: center; margin-top: 16px; color: #666;">...and ${eligibleSchemes.length - 5} more schemes. Try refining your query for more specific results.</p>`;
    }
    
    addMessage(response, false, true);
}

// Send message handler
async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;
    
    addMessage(message, true);
    userInput.value = '';
    
    await processMessage(message);
}

// Event listeners
sendBtn.addEventListener('click', sendMessage);

userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});

quickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const question = btn.getAttribute('data-question');
        userInput.value = question;
        sendMessage();
    });
});