// Programming languages data
const programmingLanguages = [
    "JavaScript", "Python", "Java", "Ruby", "Go", "Rust",
    "TypeScript", "PHP", "Swift", "Kotlin", "C++", "C#"
];

// DOM Elements
const languageSelect = document.getElementById('languageSelect');
const contentArea = document.getElementById('contentArea');
const refreshContainer = document.getElementById('refreshContainer');
const refreshBtn = document.getElementById('refreshBtn');

// State management
let currentLanguage = '';
let currentRepoData = null;

// Initialize the application
function init() {
    populateLanguageDropdown();
    setupEventListeners();
    showEmptyState();
}

// Populate language dropdown
function populateLanguageDropdown() {
    programmingLanguages.forEach(language => {
        const option = document.createElement('option');
        option.value = language;
        option.textContent = language;
        languageSelect.appendChild(option);
    });
}

// Set up event listeners
function setupEventListeners() {
    languageSelect.addEventListener('change', handleLanguageChange);
    refreshBtn.addEventListener('click', fetchRandomRepository);
}

// Handle language selection change
function handleLanguageChange(event) {
    const selectedLanguage = event.target.value;

    if (!selectedLanguage) {
        showEmptyState();
        refreshContainer.classList.add('hidden');
        currentLanguage = '';
        return;
    }

    currentLanguage = selectedLanguage;
    fetchRandomRepository();
}

// Fetch random repository for selected language
async function fetchRandomRepository() {
    if (!currentLanguage) return;

    showLoadingState();
    refreshContainer.classList.add('hidden');

    try {
        const repositories = await searchRepositories(currentLanguage);

        if (repositories.length === 0) {
            showErrorState('No repositories found for this language');
            return;
        }

        const randomRepo = getRandomRepository(repositories);
        currentRepoData = randomRepo;
        showRepositoryCard(randomRepo);
        refreshContainer.classList.remove('hidden');

    } catch (error) {
        console.error('Error fetching repositories:', error);
        showErrorState('Error fetching repositories');
    }
}

// Search repositories using GitHub API
async function searchRepositories(language) {
    const query = `language:${language}`;
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc`;

    const response = await fetch(url);

    if (!response.ok) {
        if (response.status === 403) {
            throw new Error('API rate limit exceeded. Please try again later.');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.items || [];
}

// Get random repository from array
function getRandomRepository(repositories) {
    const randomIndex = Math.floor(Math.random() * repositories.length);
    return repositories[randomIndex];
}

// UI State Functions
function showEmptyState() {
    contentArea.innerHTML = `
        <div class="empty-state">
            <h3>GitHub Repository Finder</h3>
            <p>Please select a language to find a random repository</p>
        </div>
    `;
}

function showLoadingState() {
    contentArea.innerHTML = `
        <div class="loading-state">
            <div class="loading-spinner"></div>
            <h3>GitHub Repository Finder</h3>
            <p>${currentLanguage ? `Loading ${currentLanguage} repositories...` : 'Loading, please wait..'}</p>
        </div>
    `;
}

function showErrorState(message) {
    contentArea.innerHTML = `
        <div class="error-state">
            <h3>GitHub Repository Finder</h3>
            <p class="error-message">${message}</p>
            <button class="retry-btn" onclick="fetchRandomRepository()">Click to retry</button>
        </div>
    `;

    // Re-attach event listener to retry button
    const retryBtn = contentArea.querySelector('.retry-btn');
    if (retryBtn) {
        retryBtn.addEventListener('click', fetchRandomRepository);
    }
}

function showRepositoryCard(repo) {
    const formatNumber = (num) => {
        if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'k';
        }
        return num.toString();
    };

    contentArea.innerHTML = `
        <div class="repo-card">
            <h3 class="repo-name">${repo.name}</h3>
            <p class="repo-description">${repo.description || 'No description available'}</p>
            <span class="language-tag">${repo.language || 'Not specified'}</span>
            <div class="repo-stats">
                <div class="stat">
                    <i>⭐</i> ${formatNumber(repo.stargazers_count)}
                </div>
                <div class="stat">
                    <i>🍴</i> ${formatNumber(repo.forks_count)}
                </div>
                <div class="stat">
                    <i>❗</i> ${formatNumber(repo.open_issues_count)}
                </div>
            </div>
        </div>
    `;
}

// Make fetchRandomRepository available globally for the retry button
window.fetchRandomRepository = fetchRandomRepository;

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);