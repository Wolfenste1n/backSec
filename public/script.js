class UserDashboard {
    constructor() {
        this.elements = {
            generateUserBtn: document.getElementById('generateUser'),
            loadingElement: document.getElementById('loading'),
            newsContainer: document.getElementById('newsContainer'),
            
            profilePicture: document.getElementById('profilePicture'),
            userName: document.getElementById('userName'),
            userEmail: document.getElementById('userEmail'),
            userGender: document.getElementById('userGender'),
            userAge: document.getElementById('userAge'),
            userDob: document.getElementById('userDob'),
            userPhone: document.getElementById('userPhone'),
            userCity: document.getElementById('userCity'),
            userCountry: document.getElementById('userCountry'),
            userAddress: document.getElementById('userAddress'),
            
            countryFlag: document.getElementById('countryFlag'),
            countryCapital: document.getElementById('countryCapital'),
            countryLanguage: document.getElementById('countryLanguage'),
            countryCurrency: document.getElementById('countryCurrency'),
            countryPopulation: document.getElementById('countryPopulation'),
            countryRegion: document.getElementById('countryRegion'),
            
            usdRate: document.getElementById('usdRate'),
            kztRate: document.getElementById('kztRate'),
            exchangeLastUpdated: document.getElementById('exchangeLastUpdated')
        };
        
        this.initializeEventListeners();
        this.loadInitialData();
    }

    initializeEventListeners() {
        if (this.elements.generateUserBtn) {
            this.elements.generateUserBtn.addEventListener('click', () => this.fetchUserData());
        }
    }

    async loadInitialData() {
        await this.fetchUserData();
    }

    async fetchUserData() {
        try {
            this.showLoading(true);
            
            const response = await fetch('/api/user-data');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.updateUI(data);
            
        } catch (error) {
            console.error('Error:', error);
            this.showError('Failed to fetch data. Please try again.');
        } finally {
            this.showLoading(false);
        }
    }

    updateUI(data) {
        this.updateUserInfo(data.user);
        this.updateCountryInfo(data.country);
        this.updateExchangeRates(data.exchangeRates, data.country.currencyCode);
        this.updateNews(data.news);
    }

    updateUserInfo(user) {
        this.setElementContent(this.elements.profilePicture, 'src', user.profilePicture);
        this.setElementContent(this.elements.userName, 'textContent', `${user.firstName} ${user.lastName}`);
        this.setElementContent(this.elements.userEmail, 'textContent', user.email);
        this.setElementContent(this.elements.userGender, 'textContent', this.capitalize(user.gender));
        this.setElementContent(this.elements.userAge, 'textContent', user.age);
        this.setElementContent(this.elements.userDob, 'textContent', user.dateOfBirth);
        this.setElementContent(this.elements.userPhone, 'textContent', user.phone);
        this.setElementContent(this.elements.userCity, 'textContent', user.city);
        this.setElementContent(this.elements.userCountry, 'textContent', user.country);
        this.setElementContent(this.elements.userAddress, 'textContent', user.fullAddress);
    }

    updateCountryInfo(country) {
        this.setElementContent(this.elements.countryFlag, 'src', country.flag);
        this.setElementContent(this.elements.countryCapital, 'textContent', country.capital);
        this.setElementContent(this.elements.countryLanguage, 'textContent', country.languages);
        this.setElementContent(this.elements.countryCurrency, 'textContent', `${country.currency} (${country.currencyCode})`);
        this.setElementContent(this.elements.countryPopulation, 'textContent', country.population);
        this.setElementContent(this.elements.countryRegion, 'textContent', country.region);
    }

    updateExchangeRates(rates, currencyCode) {
        if (rates && rates.usd && rates.kzt) {
            this.setElementContent(this.elements.usdRate, 'textContent', `1 ${currencyCode} = ${rates.usd.toFixed(2)} USD`);
            this.setElementContent(this.elements.kztRate, 'textContent', `1 ${currencyCode} = ${rates.kzt.toFixed(2)} KZT`);
            this.setElementContent(this.elements.exchangeLastUpdated, 'textContent', `Updated: ${new Date(rates.lastUpdated).toLocaleDateString()}`);
        } else {
            this.setElementContent(this.elements.usdRate, 'textContent', 'Rate unavailable');
            this.setElementContent(this.elements.kztRate, 'textContent', 'Rate unavailable');
            this.setElementContent(this.elements.exchangeLastUpdated, 'textContent', '');
        }
    }

    updateNews(newsArticles) {
        if (!this.elements.newsContainer) return;
        
        this.elements.newsContainer.innerHTML = '';
        
        if (!newsArticles || newsArticles.length === 0) {
            this.elements.newsContainer.innerHTML = `
                <div class="news-article">
                    <div class="news-details">
                        <h3 class="news-title">No news available</h3>
                        <p class="news-description">Could not fetch news for this country.</p>
                    </div>
                </div>
            `;
            return;
        }
        
        newsArticles.forEach(article => {
            const newsElement = this.createNewsElement(article);
            this.elements.newsContainer.appendChild(newsElement);
        });
    }

    createNewsElement(article) {
        const div = document.createElement('div');
        div.className = 'news-article';
        
        const imageHtml = article.imageUrl ? 
            `<div class="news-image">
                <img src="${article.imageUrl}" alt="${article.title}" onerror="this.onerror=null;this.src='https://via.placeholder.com/300x150?text=No+Image'">
            </div>` : '';
        
        div.innerHTML = `
            ${imageHtml}
            <div class="news-details">
                <h3 class="news-title">${article.title || 'No title'}</h3>
                <p class="news-description">${article.description || 'No description available'}</p>
                <div class="news-meta">
                    <span class="news-source">${article.source || 'Unknown'}</span>
                    <a href="${article.url}" target="_blank" class="news-link">Read</a>
                </div>
            </div>
        `;
        
        return div;
    }

    showLoading(show) {
        if (this.elements.loadingElement) {
            if (show) {
                this.elements.loadingElement.classList.add('active');
                if (this.elements.generateUserBtn) {
                    this.elements.generateUserBtn.disabled = true;
                }
            } else {
                this.elements.loadingElement.classList.remove('active');
                if (this.elements.generateUserBtn) {
                    this.elements.generateUserBtn.disabled = false;
                }
            }
        }
    }

    showError(message) {
        alert(message);
    }

    setElementContent(element, property, value) {
        if (element && element[property] !== undefined) {
            element[property] = value;
        }
    }

    capitalize(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new UserDashboard();
});