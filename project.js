const quoteElement = document.getElementById('quote');
const authorElement = document.getElementById('author');
const newQuoteButton = document.getElementById('new-quote');
const shareButton = document.getElementById('share-btn');
const shareModal = document.getElementById('share-modal');
const generatedImage = document.getElementById('generated-image');
const downloadButton = document.getElementById('download-btn');
const closeModalButton = document.getElementById('close-modal');
const quoteCanvas = document.getElementById('quote-canvas');

const apiUrl = 'https://zenquotes.io/api/random';

let currentQuote = '';
let currentAuthor = '';

async function getQuote() {
    try {
        quoteElement.innerHTML = '<span class="loading"></span> Loading...';
        authorElement.textContent = '';
        
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error('Failed to fetch quote');
        }
        const data = await response.json();
        
        quoteElement.textContent = data[0].q;
        authorElement.textContent = `- ${data[0].a}`;
        
        currentQuote = data[0].q;
        currentAuthor = data[0].a;
        
    } catch (error) {
        console.error('Error fetching quote:', error);
        quoteElement.textContent = 'Failed to load quote. Please try again.';
        authorElement.textContent = '';
        
        const fallbackQuotes = [
            {q: "The greatest glory in living lies not in never falling, but in rising every time we fall.", a: "Nelson Mandela"},
            {q: "The way to get started is to quit talking and begin doing.", a: "Walt Disney"},
            {q: "Your time is limited, so don't waste it living someone else's life.", a: "Steve Jobs"},
            {q: "If life were predictable it would cease to be life, and be without flavor.", a: "Eleanor Roosevelt"},
            {q: "If you look at what you have in life, you'll always have more.", a: "Oprah Winfrey"}
        ];
        
        const randomQuote = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
        quoteElement.textContent = randomQuote.q;
        authorElement.textContent = `- ${randomQuote.a}`;
        currentQuote = randomQuote.q;
        currentAuthor = randomQuote.a;
    }
}

function generateQuoteImage() {
    if (!currentQuote) {
        alert('Please generate a quote first!');
        return;
    }
    
    const canvas = quoteCanvas;
    const screenWidth = window.innerWidth;
    
    let canvasWidth, canvasHeight;
    
    if (screenWidth <= 480) {
        canvasWidth = 320;
        canvasHeight = 480;
    } else if (screenWidth <= 768) {
        canvasWidth = 600;
        canvasHeight = 400;
    } else if (screenWidth <= 1024) {
        canvasWidth = 700;
        canvasHeight = 450;
    } else {
        canvasWidth = 800;
        canvasHeight = 500;
    }
    
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext('2d');
    
    let quoteFontSize, authorFontSize, lineHeight, padding;
    
    if (screenWidth <= 480) {
        quoteFontSize = 20;
        authorFontSize = 18;
        lineHeight = 26;
        padding = 20;
    } else if (screenWidth <= 768) {
        quoteFontSize = 24;
        authorFontSize = 20;
        lineHeight = 30;
        padding = 30;
    } else if (screenWidth <= 1024) {
        quoteFontSize = 28;
        authorFontSize = 22;
        lineHeight = 34;
        padding = 40;
    } else {
        quoteFontSize = 32;
        authorFontSize = 24;
        lineHeight = 38;
        padding = 50;
    }
    
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#1a2a6c');
    gradient.addColorStop(0.5, '#b21f1f');
    gradient.addColorStop(1, '#fdbb2d');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    for (let i = 0; i < 20; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const radius = Math.random() * 3 + 1;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
    }
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    const borderRadius = 15;
    const x = padding;
    const y = padding;
    const width = canvas.width - (padding * 2);
    const height = canvas.height - (padding * 2);
    
    ctx.beginPath();
    ctx.moveTo(x + borderRadius, y);
    ctx.lineTo(x + width - borderRadius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + borderRadius);
    ctx.lineTo(x + width, y + height - borderRadius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - borderRadius, y + height);
    ctx.lineTo(x + borderRadius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - borderRadius);
    ctx.lineTo(x, y + borderRadius);
    ctx.quadraticCurveTo(x, y, x + borderRadius, y);
    ctx.closePath();
    ctx.fill();
    
    const maxWidth = canvas.width - (padding * 3);

    ctx.font = `italic ${quoteFontSize}px "Playfair Display"`;
    ctx.fillStyle = '#333';
    ctx.textAlign = 'center';
    
    const words = currentQuote.split(' ');
    const lines = [];
    let currentLine = words[0];
    
    for (let i = 1; i < words.length; i++) {
        const word = words[i];
        const width = ctx.measureText(currentLine + " " + word).width;
        if (width < maxWidth) {
            currentLine += " " + word;
        } else {
            lines.push(currentLine);
            currentLine = word;
        }
    }
    lines.push(currentLine);
    
    let textY = canvas.height / 2 - (lines.length * lineHeight) / 2;
    
    ctx.font = `bold ${quoteFontSize + 8}px Georgia`;
    ctx.fillText('', canvas.width / 2 - maxWidth / 2 + 10, textY - 10);
    
    ctx.font = `italic ${quoteFontSize}px "Playfair Display"`;
    for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], canvas.width / 2, textY);
        textY += lineHeight;
    }
    
    ctx.font = `bold ${quoteFontSize + 8}px Georgia`;
    ctx.fillText('', canvas.width / 2 + maxWidth / 2 - 20, textY - 10);
    
    ctx.font = `italic ${authorFontSize}px "Playfair Display"`;
    ctx.fillStyle = '#666';
    ctx.fillText(`- ${currentAuthor}`, canvas.width / 2, textY + 30);
    
    ctx.font = '16px "Playfair Display"';
    ctx.fillStyle = '#888';
    ctx.fillText(' ', canvas.width / 2, canvas.height - 40);
    
    const dataUrl = canvas.toDataURL('image/png');
    generatedImage.src = dataUrl;

    shareModal.style.display = 'flex';

    downloadButton.onclick = function() {
        const link = document.createElement('a');
        link.download = `quote-${currentAuthor.replace(/\s+/g, '-').toLowerCase()}.png`;
        link.href = dataUrl;
        link.click();
    };
}

newQuoteButton.addEventListener('click', getQuote);
shareButton.addEventListener('click', generateQuoteImage);
closeModalButton.addEventListener('click', function() {
    shareModal.style.display = 'none';
});

shareModal.addEventListener('click', function(e) {
    if (e.target === shareModal) {
        shareModal.style.display = 'none';
    }
});

getQuote();